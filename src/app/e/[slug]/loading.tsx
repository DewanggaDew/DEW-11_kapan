import Link from "next/link";
import { Fragment } from "react";
import { Doodles } from "../../doodles";

/**
 * The event page is force-dynamic and reads three tables before it can render,
 * so every way in — a remembered plan, a pasted link, the redirect after
 * creating one — used to sit on the old screen doing nothing. This draws the
 * page's furniture instead: margin scribbles, card, rules, an empty grid, at
 * the real geometry, so the plan lands on top of its own outline rather than
 * replacing a blank screen.
 */

/** Enough of a grid to read as one; the real one is 1–14 dates by 1–14 hours. */
const ROWS = 5;
const COLUMNS = 12;

export default function Loading() {
  return (
    <div className="relative min-h-screen w-full">
      {/* Seeded, so these are the very same scribbles the page itself draws. */}
      <Doodles />
      <main className="relative mx-auto w-full max-w-md px-6 py-12 sm:max-w-xl md:max-w-3xl">
        <nav className="mb-8 flex items-baseline justify-between gap-4">
          {/* Real, not a placeholder — the way out should work while you wait. */}
          <Link
            href="/"
            className="font-hand text-lg text-ink-soft transition-colors hover:text-ink"
          >
            ← kapan?
          </Link>
          <span
            aria-hidden
            className="sketch-tag h-[27px] w-[68px] shrink-0 border-[1.5px] border-faint"
          />
        </nav>

        <article className="sm:sketch-box sm:bg-raised sm:px-7 sm:py-8 md:px-10 md:py-9">
          <div aria-hidden className="animate-pulse motion-reduce:animate-none">
            <div className="mt-3 h-9 w-2/3 rounded-sm bg-faint" />
            <span className="rule-sketch mt-3 block w-32 text-faint" />

            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
              <div className="h-5 w-36 rounded-sm bg-faint" />
              <div className="h-5 w-24 rounded-sm bg-faint" />
            </div>

            <div className="mt-7 mb-3 flex items-baseline justify-between gap-3">
              <div className="h-2.5 w-40 rounded-sm bg-faint" />
              <div className="h-3.5 w-16 rounded-sm bg-faint" />
            </div>

            {/* Mirrors AvailabilityGrid: same gutter, row height and hairlines. */}
            <div
              className="-mx-4 grid gap-y-[3px] [--gutter:72px] sm:mx-0 sm:gap-y-1 sm:[--gutter:116px]"
              style={{
                gridTemplateColumns: `var(--gutter) repeat(${COLUMNS}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: ROWS }, (_, row) => (
                <Fragment key={row}>
                  <div className="flex items-center justify-end pr-2 sm:pr-3">
                    <div className="h-3.5 w-12 rounded-sm bg-faint sm:w-24" />
                  </div>
                  {Array.from({ length: COLUMNS }, (_, column) => (
                    <div
                      key={column}
                      className="h-7.5 border-[0.5px] border-faint sm:h-8.5"
                    />
                  ))}
                </Fragment>
              ))}
            </div>
          </div>

          <p className="mt-3 text-xs italic text-pencil">*finding the plan…</p>
        </article>

        <p className="mt-5 px-1 text-xs italic text-pencil">
          *all times are Jakarta wall clock.
        </p>
      </main>
    </div>
  );
}
