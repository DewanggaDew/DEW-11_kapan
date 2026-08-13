"use client";

import { useEffect, useRef } from "react";
import { cellKey } from "@/lib/cells";
import { dayLabel, formatHour, weekdayLabel } from "@/lib/date";

/**
 * The date gutter is a CSS variable so it can widen with the layout. Both
 * widths are measured, not guessed: a label that wraps stretches its whole row
 * taller than the cells in it and spills out past the edge of the card, so the
 * gutter has to hold the widest label the font can draw, plus its own padding.
 * Comico's worst cases are "Mon 20" at 13px (52.6px, +8px padding) on a phone,
 * and "Mon 20 Mar" at 15px (100px, +12px) from `sm`, where the card goes wide
 * enough to spell the month out. At the 14-date x 14-hour maximum on a 390px
 * screen the phone gutter still leaves ~21px per cell.
 *
 * Below `sm` there is no card in the way, so the breakout margin on the root
 * takes back most of the page padding — but deliberately not all of it. Undoing
 * the full 24px puts the grid's border box exactly on the screen edge on any
 * viewport up to `max-w-md`, which reads as clipped rather than as full-bleed.
 */
const COLUMNS = (hours: number) =>
  `var(--gutter) repeat(${hours}, minmax(0, 1fr))`;

/** Hour labels, and the matching column rules, land every third column. */
const TICK = 3;

export function AvailabilityGrid({
  dates,
  hours,
  mine,
  others,
  otherCount,
  onChange,
  onCommit,
  readOnly = false,
}: {
  dates: string[];
  hours: number[];
  mine: Set<string>;
  /** How many *other* people are free in each cell. */
  others: Map<string, number>;
  otherCount: number;
  onChange: (next: Set<string>) => void;
  /** Takes the new set when the change and the save happen in the same tick. */
  onCommit: (next?: Set<string>) => void;
  readOnly?: boolean;
}) {
  const columns = COLUMNS(hours.length);
  /** null when not dragging; otherwise whether this drag paints or erases. */
  const mode = useRef<"paint" | "erase" | null>(null);
  const touched = useRef(false);

  // A pointer released outside the grid still ends the drag.
  useEffect(() => {
    function end() {
      if (mode.current === null) return;
      mode.current = null;
      if (touched.current) {
        touched.current = false;
        onCommit();
      }
    }
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, [onCommit]);

  /**
   * Touch pointers stay targeted at the element the drag started on, so the
   * cell under the finger has to be looked up by coordinate.
   */
  function keyAt(x: number, y: number): string | null {
    const el = document.elementFromPoint(x, y);
    if (!(el instanceof HTMLElement)) return null;
    const { date, hour } = el.dataset;
    return date && hour ? cellKey(date, Number(hour)) : null;
  }

  function apply(key: string) {
    const painting = mode.current === "paint";
    if (mine.has(key) === painting) return;
    const next = new Set(mine);
    if (painting) next.add(key);
    else next.delete(key);
    touched.current = true;
    onChange(next);
  }

  /**
   * A whole day at once, for the common "I'm free all Saturday" case that is
   * otherwise a drag from one end of the row to the other. Full row clears it,
   * anything less fills it — so a half-marked day takes one tap, not two.
   */
  function toggleDate(date: string) {
    if (readOnly) return;
    const keys = hours.map((hour) => cellKey(date, hour));
    const filling = !keys.every((key) => mine.has(key));
    const next = new Set(mine);
    for (const key of keys) {
      if (filling) next.add(key);
      else next.delete(key);
    }
    onChange(next);
    onCommit(next);
  }

  function handleDown(e: React.PointerEvent) {
    if (readOnly) return;
    const key = keyAt(e.clientX, e.clientY);
    if (!key) return;
    e.preventDefault();
    mode.current = mine.has(key) ? "erase" : "paint";
    apply(key);
  }

  function handleMove(e: React.PointerEvent) {
    if (readOnly || mode.current === null) return;
    const key = keyAt(e.clientX, e.clientY);
    if (key) apply(key);
  }

  return (
    <div className="-mx-4 select-none [--gutter:72px] sm:mx-0 sm:[--gutter:116px]">
      <div className="grid items-end" style={{ gridTemplateColumns: columns }}>
        <div />
        {hours.map((hour, i) => (
          <div
            key={hour}
            className="pb-1.5 text-center leading-none text-pencil"
          >
            {/* Cramped on a phone, spelt out once there is room for it. */}
            <span className="text-[9px] sm:hidden">
              {i % TICK === 0 ? formatHour(hour).slice(0, 2) : ""}
            </span>
            <span className="hidden text-[11px] tracking-[0.06em] sm:inline">
              {i % TICK === 0 ? formatHour(hour) : ""}
            </span>
          </div>
        ))}
      </div>

      <div
        className={`grid gap-y-[3px] sm:gap-y-1 ${readOnly ? "" : "cursor-pointer"}`}
        style={{ gridTemplateColumns: columns, touchAction: "none" }}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
      >
        {dates.map((date) => (
          <Row
            key={date}
            date={date}
            hours={hours}
            mine={mine}
            others={others}
            otherCount={otherCount}
            onToggleDate={toggleDate}
            readOnly={readOnly}
          />
        ))}
      </div>
    </div>
  );
}

function Row({
  date,
  hours,
  mine,
  others,
  otherCount,
  onToggleDate,
  readOnly,
}: {
  date: string;
  hours: number[];
  mine: Set<string>;
  others: Map<string, number>;
  otherCount: number;
  onToggleDate: (date: string) => void;
  readOnly: boolean;
}) {
  const allMine = hours.every((hour) => mine.has(cellKey(date, hour)));

  return (
    <>
      {/* The date doubles as the handle for its own row. The ring on hover is
          the same one the create form puts under a date you're about to pick,
          so the gesture is one you've already been taught. */}
      <button
        type="button"
        disabled={readOnly}
        aria-pressed={allMine}
        title="Mark the whole day"
        onClick={() => onToggleDate(date)}
        className="flex items-center justify-end pr-2 leading-none sm:pr-3"
      >
        {/* Never wraps: a second line would stretch the row taller than its own
            cells and push the label out past the edge of the card. */}
        <span
          className={`font-hand text-[13px] whitespace-nowrap transition-colors sm:text-[15px] ${
            readOnly
              ? "text-ink-soft"
              : allMine
                ? "text-ink"
                : "circled-hint text-ink-soft hover:text-ink"
          }`}
        >
          <span className="text-pencil">{weekdayLabel(date)}</span>{" "}
          {/* The month only fits — and is only worth repeating — when wide. */}
          <span className="sm:hidden">{dayLabel(date).split(" ")[0]}</span>
          <span className="hidden sm:inline">{dayLabel(date)}</span>
        </span>
      </button>
      {hours.map((hour, i) => {
        const key = cellKey(date, hour);
        const painted = mine.has(key);
        // Sage says how many others can make it; the ink wash says whether you can.
        const share = otherCount > 0 ? (others.get(key) ?? 0) / otherCount : 0;
        return (
          <div
            key={hour}
            data-date={date}
            data-hour={hour}
            className="h-7.5 sm:h-8.5"
            style={{
              backgroundColor:
                share > 0
                  ? `color-mix(in srgb, var(--sage) ${Math.round(15 + share * 70)}%, transparent)`
                  : "transparent",
              // Your own pick is a wash *over* the sage, so a filled cell still
              // shows how many others can make it.
              backgroundImage: painted
                ? "linear-gradient(color-mix(in srgb, var(--ink) 24%, transparent) 0 100%)"
                : undefined,
              border: painted
                ? "1.5px solid var(--ink)"
                : "0.5px solid var(--faint)",
              // A rule under each hour label, so a column can be traced back up.
              ...(!painted && i % TICK === 0
                ? { borderLeftColor: "var(--pencil)" }
                : null),
            }}
          />
        );
      })}
    </>
  );
}
