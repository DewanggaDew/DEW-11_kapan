"use client";

import { useActionState, useState } from "react";
import { createEvent, type ActionState } from "./actions";
import { addDays, formatHour, monthLabel, todayWIB, weekdayIndex } from "@/lib/date";
import { MAX_DATES } from "@/lib/event";

const WEEKDAY_HEADS = ["M", "T", "W", "T", "F", "S", "S"];
const WEEKS = 6;

export function NewEventForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    createEvent,
    {},
  );
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const today = todayWIB();
  const gridStart = addDays(today, -weekdayIndex(today));
  const days = Array.from({ length: WEEKS * 7 }, (_, i) => addDays(gridStart, i));
  const atLimit = selected.size >= MAX_DATES;

  function toggle(date: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else if (next.size < MAX_DATES) next.add(date);
      return next;
    });
  }

  const sorted = [...selected].sort();

  return (
    <form action={action} className="flex flex-col gap-10">
      {sorted.map((date) => (
        <input key={date} type="hidden" name="date" value={date} />
      ))}

      <section className="flex flex-col gap-3">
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

      <section className="flex flex-col gap-3">
        <Step
          n={2}
          label="Which days might work?"
          note={`${selected.size}/${MAX_DATES} circled`}
        />
        <p className="text-[10px] uppercase tracking-[0.22em] text-pencil">
          {monthLabel(gridStart)}
          {monthLabel(days[days.length - 1]) !== monthLabel(gridStart) &&
            ` — ${monthLabel(days[days.length - 1])}`}
        </p>

        <div className="grid grid-cols-7 gap-x-1 gap-y-2.5 text-center">
          {WEEKDAY_HEADS.map((head, i) => (
            <div
              key={i}
              className="pb-1 text-[10px] uppercase tracking-[0.2em] text-pencil"
            >
              {head}
            </div>
          ))}
          {days.map((date) => {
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
                  "flex aspect-square items-center justify-center font-hand text-[15px] leading-none transition-colors",
                  past
                    ? "hatch cursor-default text-pencil/50"
                    : isSelected
                      ? "circled text-ink"
                      : disabled
                        ? "text-faint"
                        : "circled-hint text-ink-soft hover:text-ink",
                ].join(" ")}
              >
                {day === 1 ? `1/${Number(date.slice(5, 7))}` : day}
              </button>
            );
          })}
        </div>

        <p className="text-xs italic text-pencil">
          *ring every day that could work — the more, the easier this gets.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <Step n={3} label="Between what hours?" />
        <div className="flex items-center gap-2.5 font-hand">
          <HourSelect name="startHour" defaultValue={9} from={0} to={23} />
          <span className="text-pencil">to</span>
          <HourSelect name="endHour" defaultValue={23} from={1} to={24} />
          <span className="text-sm text-pencil">WIB</span>
        </div>
      </section>

      {state.error && (
        <p className="text-sm italic text-clay">*{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending || selected.size === 0}
        className="sketch-tag -rotate-[0.6deg] border-[1.5px] border-ink bg-ink px-4 py-3 font-hand text-lg text-paper shadow-[3px_3px_0_var(--pencil)] transition-transform hover:-rotate-0 disabled:border-faint disabled:bg-transparent disabled:text-pencil disabled:shadow-none"
      >
        {pending ? "Creating…" : "Create it"}
      </button>
    </form>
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

function HourSelect({
  name,
  defaultValue,
  from,
  to,
}: {
  name: string;
  defaultValue: number;
  from: number;
  to: number;
}) {
  return (
    <select
      name={name}
      defaultValue={defaultValue}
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
