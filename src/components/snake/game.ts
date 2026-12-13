// The snake's rules, with no DOM: play.ts runs them on the page and draws the result.
// The board is the contributions grid. Cells are numbered y * width + x.

/** Tuning: change these by hand after playing. */
export const DURATION_S = 45;
export const CELLS_PER_S = 6.5;
/** The same two on phones, whose board is half as wide (the last 26 weeks). */
export const PHONE_DURATION_S = 45;
export const PHONE_CELLS_PER_S = 6.5;
export const BITE_PENALTY_S = 2;
export const START_LENGTH = 3;
/** Turns pressed faster than the snake moves wait their turn, up to this many. */
const MAX_QUEUED_TURNS = 2;

export type Dir = "up" | "down" | "left" | "right";

export type Board = { width: number; height: number; counts: number[] };

export type Game = {
  width: number;
  height: number;
  /** Contributions still in each cell. */
  food: number[];
  /** Cells that still have some. */
  foodLeft: number;
  /** Cells, head first. */
  snake: number[];
  /** Segments still to add: the tail stays put while this is above zero. */
  grow: number;
  dir: Dir;
  turns: Dir[];
  /** Contributions eaten so far. */
  eaten: number;
};

export type GameEvent =
  | { type: "ate"; cell: number; n: number }
  /** The head ran into the body, which was cut off there. `cut` is what fell off. */
  | { type: "bit"; cut: number[] }
  /** Every cell with contributions has been eaten. */
  | { type: "cleared" };

const OPPOSITE: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" };
const MOVE: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

/** A new game, the snake one cell long on `start`, heading left. It grows to START_LENGTH as it moves off. */
export function createGame(board: Board, start: number): Game {
  const food = [...board.counts];
  return {
    width: board.width,
    height: board.height,
    food,
    foodLeft: food.filter((n) => n > 0).length,
    snake: [start],
    grow: START_LENGTH - 1,
    dir: "left",
    turns: [],
    eaten: 0,
  };
}

/** Queues a turn. Turning straight back, or the way it's already going, is ignored. */
export function turn(game: Game, dir: Dir) {
  const last = game.turns[game.turns.length - 1] ?? game.dir;
  if (game.turns.length >= MAX_QUEUED_TURNS || dir === last || dir === OPPOSITE[last]) return;
  game.turns.push(dir);
}

/** Moves the snake one cell. Edges wrap on all four sides, and nothing kills it. */
export function step(game: Game): GameEvent[] {
  const events: GameEvent[] = [];
  const { width, height, snake } = game;
  game.dir = game.turns.shift() ?? game.dir;

  const [dx, dy] = MOVE[game.dir];
  const x = (((snake[0] % width) + dx) % width + width) % width;
  const y = ((Math.floor(snake[0] / width) + dy) % height + height) % height;
  const cell = y * width + x;

  // The tail moves out first, so the head may follow straight into the cell it leaves.
  if (game.grow > 0) game.grow--;
  else snake.pop();

  const bitten = snake.indexOf(cell);
  if (bitten !== -1) {
    // The head takes the bitten cell; everything behind it falls off.
    events.push({ type: "bit", cut: snake.splice(bitten).slice(1) });
  }
  snake.unshift(cell);

  const n = game.food[cell];
  if (n > 0) {
    game.food[cell] = 0;
    game.foodLeft--;
    game.eaten += n;
    game.grow++;
    events.push({ type: "ate", cell, n });
    if (game.foodLeft === 0) events.push({ type: "cleared" });
  }
  return events;
}
