"use client";

import { useActionState, useState } from "react";
import { createEvent, type ActionState } from "./actions";
import {
  addDays,
  addMonths,
  daysInMonth,
  formatHour,
  monthLabel,
  todayWIB,
  weekdayIndex,
} from "@/lib/date";
import { MAX_DATES, MAX_HOURS } from "@/lib/event";

const WEEKDAY_HEADS = ["M", "T", "W", "T", "F", "S", "S"];

export function NewEventForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    createEvent,
    {},
  );
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [startHour, setStartHour] = useState(9);
  const [endHour, setEndHour] = useState(23);

  const today = todayWIB();
  const firstMonth = addMonths(today, 0);
  const [month, setMonth] = useState(firstMonth);

  const leading = weekdayIndex(month);
  const filled = leading + daysInMonth(month);
  const days = Array.from({ length: Math.ceil(filled / 7) * 7 }, (_, i) =>
    i >= leading && i < filled ? addDays(month, i - leading) : null,
  );
  const atLimit = selected.size >= MAX_DATES;
  const selectedHere = [...selected].filter((d) => d.slice(0, 7) === month.slice(0, 7)).length;

  function toggle(date: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else if (next.size < MAX_DATES) next.add(date);
      return next;
    });
  }

  /** Moving the start drags the end along rather than leaving an illegal span. */
  function pickStart(hour: number) {
    setStartHour(hour);
    setEndHour(Math.min(Math.max(endHour, hour + 1), hour + MAX_HOURS, 24));
  }

  const sorted = [...selected].sort();

  return (
    <form action={action} className="flex flex-col gap-6">
      {sorted.map((date) => (
        <input key={date} type="hidden" name="date" value={date} />
      ))}

      <section className="flex flex-col gap-2">
        <Step n={1} label="What are we doing?" />
        <div>
          <input
            name="title"
            required
            maxLength={80}
            placeholder="Futsal, dinner, whatever"
            className="peer w-full bg-transparent px-1 pb-1.5 font-hand text-xl outline-none placeholder:text-pencil/70"
          />
          <span
            aria-hidden
            className="rule-sketch block text-ink/70 peer-focus:text-sage"
          />
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <Step
          n={2}
          label="Which days might work?"
          note={`${selected.size}/${MAX_DATES} circled`}
        />
        <div className="flex items-center justify-between gap-3">
          <MonthArrow
            label="Previous month"
            disabled={month <= firstMonth}
            onClick={() => setMonth(addMonths(month, -1))}
          >
            ‹
          </MonthArrow>
          <p className="font-hand text-base text-ink">{monthLabel(month)}</p>
          <MonthArrow
            label="Next month"
            onClick={() => setMonth(addMonths(month, 1))}
          >
            ›
          </MonthArrow>
        </div>

        <div className="grid grid-cols-7 gap-x-1 gap-y-1 text-center">
          {WEEKDAY_HEADS.map((head, i) => (
            <div
              key={i}
              className="text-[10px] uppercase tracking-[0.2em] text-pencil"
            >
              {head}
            </div>
          ))}
          {days.map((date, i) => {
            if (!date) return <div key={`pad-${i}`} className="h-9" />;
            const past = date < today;
            const isSelected = selected.has(date);
            const disabled = past || (atLimit && !isSelected);
            const day = Number(date.slice(8));
            return (
              <button
                key={date}
                type="button"
                disabled={disabled}
                onClick={() => toggle(date)}
                className={[
                  "mx-auto flex h-9 w-9 items-center justify-center font-hand text-[15px] leading-none transition-colors",
                  past
                    ? "hatch cursor-default text-pencil/50"
                    : isSelected
                      ? "circled text-ink"
                      : disabled
                        ? "text-faint"
                        : "circled-hint text-ink-soft hover:text-ink",
                ].join(" ")}
              >
                {day}
              </button>
            );
          })}
        </div>

        <p className="text-[11px] italic text-pencil">
          *ring every day that could work — the more, the easier this gets.
          {selected.size > selectedHere &&
            ` (${selected.size - selectedHere} circled in other months)`}
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <Step
          n={3}
          label="Between what hours?"
          note={`${endHour - startHour}/${MAX_HOURS} hours`}
        />
        <div className="flex items-center gap-2.5 font-hand">
          <HourSelect
            name="startHour"
            value={startHour}
            onChange={pickStart}
            from={0}
            to={23}
          />
          <span className="text-pencil">to</span>
          {/* The grid gets a column per hour, so the span it can draw is what
              the end select offers — there is no invalid choice to make. */}
          <HourSelect
            name="endHour"
            value={endHour}
            onChange={setEndHour}
            from={startHour + 1}
            to={Math.min(24, startHour + MAX_HOURS)}
          />
          <span className="text-sm text-pencil">WIB</span>
        </div>
      </section>

      {state.error && (
        <p className="text-sm italic text-clay">*{state.error}</p>
      )}

      {/* Pending keeps the solid fill and moves: a button that fades the moment
          you press it reads as dead, not busy — and the wait here covers the
          insert *and* the trip to the new page. Only nothing-circled goes pale. */}
      <button
        type="submit"
        disabled={pending || selected.size === 0}
        className={[
          "sketch-tag -rotate-[0.6deg] border-[1.5px] px-4 py-2.5 font-hand text-lg transition-transform",
          selected.size === 0
            ? "border-faint bg-transparent text-pencil shadow-none"
            : "border-ink bg-ink text-paper shadow-[3px_3px_0_var(--pencil)] enabled:hover:-rotate-0",
        ].join(" ")}
      >
        {pending ? (
          <>
            Creating
            <Dots />
          </>
        ) : (
          "Create it"
        )}
      </button>
    </form>
  );
}

/** Motion, so a pending button is visibly working rather than just stuck. */
function Dots() {
  return (
    <span aria-hidden className="inkdots">
      <span>.</span>
      <span>.</span>
      <span>.</span>
    </span>
  );
}

function Step({
  n,
  label,
  note,
}: {
  n: number;
  label: string;
  note?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="flex items-baseline gap-2.5 font-hand text-[17px]">
        <span className="circled-soft shrink-0 px-[3px] text-sm text-ink-soft">
          {n}
        </span>
        {label}
      </span>
      {note && (
        <span className="shrink-0 text-[11px] uppercase tracking-[0.14em] text-pencil">
          {note}
        </span>
      )}
    </div>
  );
}

function MonthArrow({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={[
        "px-2 py-0.5 font-hand text-lg leading-none transition-colors",
        disabled
          ? "text-faint"
          : "circled-soft text-ink-soft hover:text-ink",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function HourSelect({
  name,
  value,
  onChange,
  from,
  to,
}: {
  name: string;
  value: number;
  onChange: (hour: number) => void;
  from: number;
  to: number;
}) {
  return (
    <select
      name={name}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="sketch-tag border-[1.5px] border-ink/60 bg-transparent px-3 py-2 outline-none focus:border-sage"
    >
      {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((hour) => (
        <option key={hour} value={hour} className="bg-paper font-hand">
          {formatHour(hour)}
        </option>
      ))}
    </select>
  );
}
