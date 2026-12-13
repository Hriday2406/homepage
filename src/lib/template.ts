/** Fills {placeholders} in a line of copy from site.ts: fill("{n} eaten", { n: 3 }) is "3 eaten". */
export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

/** 1415 → "1,415", the same on the server and in every browser. */
export const formatCount = (n: number) => n.toLocaleString("en-US");

/** 3 → "03", for the numbers on sections, work areas and projects. */
export const pad = (n: number) => String(n).padStart(2, "0");
