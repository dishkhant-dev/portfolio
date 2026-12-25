/** Colours of a Patola cloth: rani pink, aubergine, marigold, leaf green and white. */
const THREADS = ["#c4135f", "#2b0a26", "#f7b21b", "#0c7a5b", "#fff7f0"] as const;

/** The same words always give the same numbers, so a name always gives the same cloth. */
function seeded(text: string) {
  let hash = 2166136261;
  for (const letter of text.trim().toLowerCase())
    hash = Math.imul(hash ^ (letter.codePointAt(0) ?? 0), 16777619);
  return () => {
    hash = (hash + 0x6d2b79f5) | 0;
    let t = Math.imul(hash ^ (hash >>> 15), 1 | hash);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Ring = { main: number; other: number; kind: "plain" | "teeth" | "dots" };

/** Rings around a centre, from the middle outwards. Neighbours never share a colour. */
function rings(random: () => number, length: number, ground: number): Ring[] {
  const list: Ring[] = [];
  let last = ground;
  while (list.length < length) {
    const main = [0, 1, 2, 3, 4].filter((c) => c !== last)[Math.floor(random() * 4)] ?? 0;
    const other = [0, 1, 2, 4].filter((c) => c !== main)[Math.floor(random() * 3)] ?? 4;
    const roll = random();
    const kind = roll < 0.5 ? "plain" : roll < 0.8 ? "teeth" : "dots";
    const width = 1 + Math.floor(random() * 3);
    for (let i = 0; i < width; i++) list.push({ main, other, kind });
    last = main;
  }
  return list.slice(0, length);
}

export const TILE = 28;

/** Which thread shows at each crossing of one repeat of the cloth. */
export function tile(text: string): string[][] {
  const random = seeded(text || " ");
  const half = TILE / 2;
  const big = rings(random, half + 1, 1);
  const small = rings(random, half + 1, 0);
  const petal = Math.floor(random() * 3) + 2;
  return Array.from({ length: TILE }, (_, y) =>
    Array.from({ length: TILE }, (_, x) => {
      const a = Math.abs(x - half);
      const b = Math.abs(y - half);
      const inside = a + b <= half;
      const distance = inside ? a + b : TILE - a - b;
      const near = inside ? Math.min(a, b) : half - Math.max(a, b);
      const ring = (inside ? big : small)[distance];
      if (!ring) return THREADS[1];
      const swap =
        ring.kind === "teeth"
          ? near % 2 === 1
          : ring.kind === "dots"
            ? near % petal === 0
            : distance > 2 && near === 0 && distance < half - 2;
      return THREADS[swap ? ring.other : ring.main] ?? THREADS[1];
    }),
  );
}
