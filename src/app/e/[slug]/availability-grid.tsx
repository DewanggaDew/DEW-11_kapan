"use client";

import { useEffect, useRef } from "react";
import { cellKey } from "@/lib/cells";
import { dayLabel, formatHour, weekdayLabel } from "@/lib/date";

/**
 * The date gutter is a CSS variable so it can widen with the layout: 44px on a
 * phone (at the 14-date x 14-hour maximum on a 390px screen that still leaves
 * ~21px per cell — see the breakout margin on the root, which reclaims the
 * card's padding), and 92px from `md`, where the card itself goes wide enough
 * to spell the whole date out.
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
  onCommit: () => void;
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
    <div className="-mx-7 select-none [--gutter:44px] sm:mx-0 md:[--gutter:92px]">
      <div className="grid items-end" style={{ gridTemplateColumns: columns }}>
        <div />
        {hours.map((hour, i) => (
          <div
            key={hour}
            className="pb-1.5 text-center leading-none text-pencil"
          >
            {/* Cramped on a phone, spelt out once there is room for it. */}
            <span className="text-[9px] md:hidden">
              {i % TICK === 0 ? formatHour(hour).slice(0, 2) : ""}
            </span>
            <span className="hidden text-[11px] tracking-[0.06em] md:inline">
              {i % TICK === 0 ? formatHour(hour) : ""}
            </span>
          </div>
        ))}
      </div>

      <div
        className={`grid gap-y-[3px] md:gap-y-1 ${readOnly ? "" : "cursor-pointer"}`}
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
}: {
  date: string;
  hours: number[];
  mine: Set<string>;
  others: Map<string, number>;
  otherCount: number;
}) {
  return (
    <>
      <div className="flex items-center justify-end pr-2 leading-none md:pr-3">
        <span className="font-hand text-[13px] text-ink-soft md:text-[15px]">
          <span className="text-pencil">{weekdayLabel(date)}</span>{" "}
          {/* The month only fits — and is only worth repeating — when wide. */}
          <span className="md:hidden">{dayLabel(date).split(" ")[0]}</span>
          <span className="hidden md:inline">{dayLabel(date)}</span>
        </span>
      </div>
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
            className="h-[26px] md:h-8.5"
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
