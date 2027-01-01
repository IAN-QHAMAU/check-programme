/** The wide awake crew. Each has two pictures in public/crew: name.webp and name-asleep.webp. */
export const CREW = [
  "clock",
  "mug",
  "rooster",
  "battery",
  "bulb",
  "moon",
  "owl",
  "toaster",
  "radio",
  "torch",
  "kettle",
  "sun",
] as const;
export type CrewMember = (typeof CREW)[number];

function hash(seed: string): number {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return (h ^ (h >>> 15)) >>> 0;
}

/** Gives every project its own character, and only repeats one once all of them are taken. */
export function castCrew(seeds: string[]): Map<string, CrewMember> {
  const uses = CREW.map(() => 0);
  return new Map(
    [...seeds].sort().map((seed) => {
      const fewest = Math.min(...uses);
      let i = hash(seed) % CREW.length;
      while (uses[i] !== fewest) i = (i + 1) % CREW.length;
      uses[i]++;
      return [seed, CREW[i]];
    }),
  );
}
