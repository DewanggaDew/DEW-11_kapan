/*
 * Margin scribbles. Pure decoration — the kind of thing that fills the empty
 * part of a notebook page while you wait for everyone to answer. Desktop only:
 * on a phone there is no margin to draw in.
 *
 * Each shape is a list of paths on a 100x100 grid. Placement is pseudo-random
 * but seeded, so the server and the client draw the same page.
 */

const SHAPES: string[][] = [
  // mug
  [
    "M24 38c14-2 30-2 45 0 1 12 0 22-3 30-2 6-8 9-19 9s-17-3-19-9c-3-8-4-18-4-30Z",
    "M69 46c6-2 11 0 11 6s-5 11-11 12",
    "M36 26c3-4-2-7 1-11",
    "M50 24c3-4-2-7 1-11",
    "M64 26c3-4-2-7 1-11",
  ],
  // paper plane
  ["M16 50 84 20 58 84 45 59Z", "M45 59 84 20"],
  // squiggle arrow
  ["M12 58c12-16 24 8 36-6s20 6 32-8", "M73 40l8 4-6 8"],
  // moon and stars
  [
    "M62 22c-13 4-22 16-22 29 0 16 13 29 29 29 4 0 8-1 12-3-16-2-28-15-28-31 0-9 3-18 9-24Z",
    "M26 30v10M21 35h10",
    "M30 62v8M26 66h8",
  ],
  // alarm clock
  [
    "M50 27c16 0 28 12 28 27S66 81 50 81 22 69 22 54s12-27 28-27Z",
    "M28 31c-6-5-6-11 0-14",
    "M72 31c6-5 6-11 0-14",
    "M32 77l-6 9",
    "M68 77l6 9",
    "M50 54V38",
    "M50 54l12 7",
  ],
  // calendar with a circled day
  [
    "M21 31c20-2 39-2 58 0 2 16 2 32 0 48-19 2-38 2-58 0-2-16-2-32 0-48Z",
    "M21 46c20-2 38-2 58 0",
    "M35 32V21",
    "M65 32V21",
    "M50 53c8 0 14 4 14 10s-6 10-14 10-14-4-14-10 6-10 14-10Z",
  ],
  // speech bubble
  [
    "M22 28c19-2 37-2 56 0 2 12 2 24 0 36-11 1-22 2-33 2l-13 10 1-10c-5 0-8-1-11-2-2-12-2-24 0-36Z",
    "M42 42c1-6 5-9 10-8 6 1 8 6 4 10-3 3-6 4-6 8",
    "M50 60h.01",
  ],
  // sparkle burst
  [
    "M50 22v18M50 60v18M22 50h18M60 50h18",
    "M30 30l13 13M57 57l13 13M70 30L57 43M43 57 30 70",
  ],
  // pencil
  ["M20 80l7-18 36-36 11 11-36 36-18 7Z", "M55 30l11 11", "M27 62l11 11"],
  // star
  ["M50 20l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3Z"],
  // heart
  [
    "M50 78S22 60 22 42c0-10 8-16 16-16 6 0 10 3 12 7 2-4 6-7 12-7 8 0 16 6 16 16 0 18-28 36-28 36Z",
  ],
  // hourglass
  [
    "M30 20h40",
    "M30 80h40",
    "M32 20c0 14 18 22 18 30s-18 16-18 30",
    "M68 20c0 14-18 22-18 30s18 16 18 30",
  ],
  // pin
  ["M38 22h24", "M42 22c-1 10-3 16-8 22h32c-5-6-7-12-8-22", "M50 44v34"],
  // tick
  ["M24 52l16 18 36-42"],
  // balloon
  [
    "M50 20c11 0 19 9 19 20 0 12-11 22-19 26-8-4-19-14-19-26 0-11 8-20 19-20Z",
    "M50 66c-1 5 3 6 2 11s-4 6-3 11",
  ],
  // envelope
  [
    "M21 35c19-2 39-2 58 0 1 11 1 21 0 31-19 2-39 2-58 0-1-10-1-20 0-31Z",
    "M21 35l29 20 29-20",
  ],
];

/** Seeded so a re-render never shuffles the page. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Two bands down the sides of the page. The reading column sits between them,
// so nothing is ever drawn under the words.
// Two loose columns per gutter, the inner one dropped half a row, so the page
// fills up without anything stacking on top of anything else.
const COLUMNS = [
  { lo: 14, hi: 44, offset: 0 },
  { lo: 56, hi: 86, offset: 0.5 },
];
const ROWS = 9;

const random = seeded(20260809);

function scatter() {
  return COLUMNS.flatMap(({ lo, hi, offset }) =>
    Array.from({ length: ROWS }, (_, row) => ({
      left: lo + random() * (hi - lo),
      top: 4 + (row + offset + random() * 0.6) * (92 / (ROWS + offset)),
      rotate: -22 + random() * 44,
      scale: 0.75 + random() * 0.4,
      opacity: 0.2 + random() * 0.22,
      shape: SHAPES[Math.floor(random() * SHAPES.length)],
    })),
  );
}

const GUTTERS = [
  { side: "left-0", items: scatter() },
  { side: "right-0", items: scatter() },
];

export function Doodles() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 hidden overflow-hidden text-pencil lg:block"
    >
      {/* The gutters are whatever is left over beside the reading column, so
          nothing is ever drawn under the words, at any width. */}
      {GUTTERS.map(({ side, items }) => (
        <div
          key={side}
          className={`absolute inset-y-0 ${side} w-[calc(50%-14rem)]`}
        >
          {items.map((doodle, i) => (
            <svg
              key={i}
              viewBox="0 0 100 100"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="absolute w-16"
              style={{
                left: `${doodle.left}%`,
                top: `${doodle.top}%`,
                opacity: doodle.opacity,
                transform: `translate(-50%, -50%) rotate(${doodle.rotate}deg) scale(${doodle.scale})`,
              }}
            >
              {doodle.shape.map((d, j) => (
                <path key={j} d={d} />
              ))}
            </svg>
          ))}
        </div>
      ))}
    </div>
  );
}
