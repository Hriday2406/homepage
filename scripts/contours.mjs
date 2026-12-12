// Draws the topographic contour lines behind the Path section into
// public/backgrounds/contours.svg. Run it by hand (node scripts/contours.mjs) when the look
// should change; it isn't part of the build.
//
// It sums a few octaves of gradient noise that repeats exactly at the tile's edges, traces
// lines of equal height through it with marching squares, joins the pieces into long
// lines and thins their points. Because the noise repeats, the lines meet up across the
// edges and the tile repeats down a section of any length without a seam. Every fifth line
// is a little heavier, like the index contours on a survey map.

import { mkdirSync, writeFileSync } from "node:fs";

const TILE = 1200; // px, the tile's width and height
const STEP = 8; // px between samples
const LEVELS = 28; // contour lines between the lowest and highest ground
const OCTAVES = [
  { period: 4, weight: 1 },
  { period: 8, weight: 0.45 },
  { period: 16, weight: 0.18 },
];
const SEED = 2406;
const TOLERANCE = 0.7; // px a thinned line may stray from the traced one
const OUT = new URL("../public/backgrounds/contours.svg", import.meta.url);

// A small seeded random number generator, so the same seed always draws the same map.
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Gradient noise on a lattice that wraps every `period` cells.
function octave(period, next) {
  const grads = Array.from({ length: period * period }, () => {
    const a = next() * Math.PI * 2;
    return [Math.cos(a), Math.sin(a)];
  });
  const grad = (i, j) => grads[(((j % period) + period) % period) * period + (((i % period) + period) % period)];
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  return (u, v) => {
    const x = u * period;
    const y = v * period;
    const i = Math.floor(x);
    const j = Math.floor(y);
    const fx = x - i;
    const fy = y - j;
    const dot = (di, dj) => {
      const [gx, gy] = grad(i + di, j + dj);
      return gx * (fx - di) + gy * (fy - dj);
    };
    const sx = fade(fx);
    const top = dot(0, 0) + (dot(1, 0) - dot(0, 0)) * sx;
    const bottom = dot(0, 1) + (dot(1, 1) - dot(0, 1)) * sx;
    return top + (bottom - top) * fade(fy);
  };
}

const next = random(SEED);
const layers = OCTAVES.map(({ period, weight }) => ({ noise: octave(period, next), weight }));
const height = (u, v) => layers.reduce((sum, { noise, weight }) => sum + noise(u, v) * weight, 0);

// Sample the ground. Point N is point 0 again, which is what makes the edges meet.
const N = TILE / STEP;
const ground = [];
for (let j = 0; j <= N; j++) {
  const row = [];
  for (let i = 0; i <= N; i++) row.push(height((i % N) / N, (j % N) / N));
  ground.push(row);
}
const all = ground.flat();
const low = Math.min(...all);
const high = Math.max(...all);

// Marching squares: for each level, the pieces of line crossing each cell.
function trace(level) {
  const pieces = [];
  const cross = (x1, y1, a, x2, y2, b) => {
    const t = (level - a) / (b - a);
    return [(x1 + (x2 - x1) * t) * STEP, (y1 + (y2 - y1) * t) * STEP];
  };
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const a = ground[j][i]; // top left
      const b = ground[j][i + 1]; // top right
      const c = ground[j + 1][i + 1]; // bottom right
      const d = ground[j + 1][i]; // bottom left
      const top = () => cross(i, j, a, i + 1, j, b);
      const right = () => cross(i + 1, j, b, i + 1, j + 1, c);
      const bottom = () => cross(i, j + 1, d, i + 1, j + 1, c);
      const left = () => cross(i, j, a, i, j + 1, d);
      const index = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (c > level ? 2 : 0) | (d > level ? 1 : 0);
      const saddleHigh = (a + b + c + d) / 4 > level;
      switch (index) {
        case 1: case 14: pieces.push([left(), bottom()]); break;
        case 2: case 13: pieces.push([bottom(), right()]); break;
        case 3: case 12: pieces.push([left(), right()]); break;
        case 4: case 11: pieces.push([top(), right()]); break;
        case 6: case 9: pieces.push([top(), bottom()]); break;
        case 7: case 8: pieces.push([left(), top()]); break;
        case 5:
          if (saddleHigh) pieces.push([left(), top()], [bottom(), right()]);
          else pieces.push([left(), bottom()], [top(), right()]);
          break;
        case 10:
          if (saddleHigh) pieces.push([left(), bottom()], [top(), right()]);
          else pieces.push([left(), top()], [bottom(), right()]);
          break;
      }
    }
  }
  return pieces;
}

// Join pieces that share an end into long lines.
function join(pieces) {
  const key = ([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`;
  const ends = new Map();
  pieces.forEach((piece, n) => {
    for (const point of piece) {
      const k = key(point);
      if (!ends.has(k)) ends.set(k, []);
      ends.get(k).push(n);
    }
  });
  const used = new Set();
  const lines = [];
  const grow = (line, at) => {
    for (;;) {
      const tip = at === "end" ? line[line.length - 1] : line[0];
      const n = (ends.get(key(tip)) ?? []).find((m) => !used.has(m));
      if (n === undefined) return;
      used.add(n);
      const [p, q] = pieces[n];
      const other = key(p) === key(tip) ? q : p;
      if (at === "end") line.push(other);
      else line.unshift(other);
    }
  };
  pieces.forEach((piece, n) => {
    if (used.has(n)) return;
    used.add(n);
    const line = [...piece];
    grow(line, "end");
    grow(line, "start");
    lines.push(line);
  });
  return lines;
}

// Ramer-Douglas-Peucker: drop points that barely change the line's shape.
function thin(line) {
  if (line.length < 3) return line;
  const [ax, ay] = line[0];
  const [bx, by] = line[line.length - 1];
  const length = Math.hypot(bx - ax, by - ay) || 1;
  let far = 0;
  let at = 0;
  for (let n = 1; n < line.length - 1; n++) {
    const [px, py] = line[n];
    const distance = Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / length;
    if (distance > far) {
      far = distance;
      at = n;
    }
  }
  if (far <= TOLERANCE) return [line[0], line[line.length - 1]];
  return [...thin(line.slice(0, at + 1)).slice(0, -1), ...thin(line.slice(at))];
}

const round = (n) => Math.round(n * 10) / 10;
function path(lines) {
  return lines
    .map((line) => {
      const [first, ...rest] = line;
      let [x, y] = first.map(round);
      let d = `M${x} ${y}`;
      for (const point of rest) {
        const [nx, ny] = point.map(round);
        d += `l${round(nx - x)} ${round(ny - y)}`;
        [x, y] = [nx, ny];
      }
      return d;
    })
    .join("");
}

const plain = [];
const index = [];
for (let n = 1; n <= LEVELS; n++) {
  const level = low + ((high - low) * n) / (LEVELS + 1);
  const lines = join(trace(level)).map(thin);
  (n % 5 === 0 ? index : plain).push(...lines);
}

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TILE} ${TILE}" width="${TILE}" height="${TILE}" fill="none" stroke="#ede7dc" stroke-linecap="round" stroke-linejoin="round">` +
  `<path stroke-width="1" d="${path(plain)}"/>` +
  `<path stroke-width="1.6" d="${path(index)}"/>` +
  `</svg>\n`;

mkdirSync(new URL(".", OUT), { recursive: true });
writeFileSync(OUT, svg);
console.log(`contours.svg: ${(svg.length / 1024).toFixed(1)} KB, ${plain.length + index.length} lines`);
