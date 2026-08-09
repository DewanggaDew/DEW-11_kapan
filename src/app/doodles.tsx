/*
 * Margin scribbles. Pure decoration — the kind of thing you draw in the empty
 * part of a notebook page while you wait for everyone to answer. Desktop only:
 * on a phone there is no margin to draw in.
 */

const strokeProps = {
  viewBox: "0 0 100 100",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Mug() {
  return (
    <svg {...strokeProps} className="w-24 -rotate-6">
      <path d="M24 38c14-2 30-2 45 0 1 12 0 22-3 30-2 6-8 9-19 9s-17-3-19-9c-3-8-4-18-4-30Z" />
      <path d="M69 46c6-2 11 0 11 6s-5 11-11 12" />
      <path d="M36 26c3-4-2-7 1-11" />
      <path d="M50 24c3-4-2-7 1-11" />
      <path d="M64 26c3-4-2-7 1-11" />
    </svg>
  );
}

function PaperPlane() {
  return (
    <svg {...strokeProps} className="w-20 rotate-[8deg]">
      <path d="M16 50 84 20 58 84 45 59Z" />
      <path d="M45 59 84 20" />
    </svg>
  );
}

function Squiggle() {
  return (
    <svg {...strokeProps} className="w-28 -rotate-3">
      <path d="M12 58c12-16 24 8 36-6s20 6 32-8" />
      <path d="M73 40l8 4-6 8" />
    </svg>
  );
}

function Moon() {
  return (
    <svg {...strokeProps} className="w-24 rotate-[10deg]">
      <path d="M62 22c-13 4-22 16-22 29 0 16 13 29 29 29 4 0 8-1 12-3-16-2-28-15-28-31 0-9 3-18 9-24Z" />
      <path d="M26 30v10M21 35h10" />
      <path d="M30 62v8M26 66h8" />
    </svg>
  );
}

function Clock() {
  return (
    <svg {...strokeProps} className="w-24 rotate-3">
      <path d="M50 27c16 0 28 12 28 27S66 81 50 81 22 69 22 54s12-27 28-27Z" />
      <path d="M28 31c-6-5-6-11 0-14" />
      <path d="M72 31c6-5 6-11 0-14" />
      <path d="M32 77l-6 9" />
      <path d="M68 77l6 9" />
      <path d="M50 54V38" />
      <path d="M50 54l12 7" />
    </svg>
  );
}

function Calendar() {
  return (
    <svg {...strokeProps} className="w-24 -rotate-2">
      <path d="M21 31c20-2 39-2 58 0 2 16 2 32 0 48-19 2-38 2-58 0-2-16-2-32 0-48Z" />
      <path d="M21 46c20-2 38-2 58 0" />
      <path d="M35 32V21" />
      <path d="M65 32V21" />
      <ellipse cx="50" cy="63" rx="14" ry="10" transform="rotate(-8 50 63)" />
    </svg>
  );
}

function Bubble() {
  return (
    <svg {...strokeProps} className="w-24 rotate-[5deg]">
      <path d="M22 28c19-2 37-2 56 0 2 12 2 24 0 36-11 1-22 2-33 2l-13 10 1-10c-5 0-8-1-11-2-2-12-2-24 0-36Z" />
      <path d="M42 42c1-6 5-9 10-8 6 1 8 6 4 10-3 3-6 4-6 8" />
      <path d="M50 60h.01" />
    </svg>
  );
}

function Burst() {
  return (
    <svg {...strokeProps} className="w-20 -rotate-12">
      <path d="M50 22v18M50 60v18M22 50h18M60 50h18" />
      <path d="M30 30l13 13M57 57l13 13M70 30L57 43M43 57 30 70" />
    </svg>
  );
}

export function Doodles() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 hidden text-pencil/45 lg:block"
    >
      <div className="absolute inset-y-0 left-0 flex w-[calc(50%-14rem)] flex-col items-center justify-around py-20">
        <Mug />
        <PaperPlane />
        <Squiggle />
        <Moon />
      </div>
      <div className="absolute inset-y-0 right-0 flex w-[calc(50%-14rem)] flex-col items-center justify-around py-20">
        <Clock />
        <Calendar />
        <Bubble />
        <Burst />
      </div>
    </div>
  );
}
