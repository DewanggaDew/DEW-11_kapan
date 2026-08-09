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
    <form action={action} className="flex flex-col gap-6">
      {sorted.map((date) => (
        <input key={date} type="hidden" name="date" value={date} />
      ))}

      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium">What are we doing?</span>
        <input
          name="title"
          required
          maxLength={80}
          placeholder="Futsal, dinner, whatever"
          className="rounded-lg border border-black/15 bg-transparent px-3 py-2.5 outline-none focus:border-black/50 dark:border-white/20 dark:focus:border-white/60"
        />
      </label>

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-medium">Which days might work?</span>
          <span className="text-xs opacity-60">
            {selected.size}/{MAX_DATES}
          </span>
        </div>
        <p className="text-xs opacity-60">
          {monthLabel(gridStart)}
          {monthLabel(days[days.length - 1]) !== monthLabel(gridStart) &&
            ` – ${monthLabel(days[days.length - 1])}`}
        </p>

        <div className="grid grid-cols-7 gap-1 text-center">
          {WEEKDAY_HEADS.map((head, i) => (
            <div key={i} className="pb-1 text-xs opacity-50">
              {head}
            </div>
          ))}
          {days.map((date) => {
            const past = date < today;
            const isSelected = selected.has(date);
            const day = Number(date.slice(8));
            return (
              <button
                key={date}
                type="button"
                disabled={past || (atLimit && !isSelected)}
                onClick={() => toggle(date)}
                className={[
                  "aspect-square rounded-md text-sm transition-colors",
                  past
                    ? "cursor-default opacity-25"
                    : isSelected
                      ? "bg-foreground text-background font-semibold"
                      : "border border-black/10 hover:border-black/40 disabled:opacity-30 disabled:hover:border-black/10 dark:border-white/15 dark:hover:border-white/50 dark:disabled:hover:border-white/15",
                ].join(" ")}
              >
                {day === 1 ? `1/${Number(date.slice(5, 7))}` : day}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Between what hours?</span>
        <div className="flex items-center gap-2">
          <HourSelect name="startHour" defaultValue={9} from={0} to={23} />
          <span className="opacity-50">to</span>
          <HourSelect name="endHour" defaultValue={23} from={1} to={24} />
          <span className="text-sm opacity-60">WIB</span>
        </div>
      </div>

      {state.error && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending || selected.size === 0}
        className="rounded-lg bg-foreground px-4 py-3 font-medium text-background disabled:opacity-40"
      >
        {pending ? "Creating…" : "Create"}
      </button>
    </form>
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
      className="rounded-lg border border-black/15 bg-transparent px-3 py-2 outline-none focus:border-black/50 dark:border-white/20 dark:focus:border-white/60"
    >
      {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((hour) => (
        <option key={hour} value={hour} className="bg-background">
          {formatHour(hour)}
        </option>
      ))}
    </select>
  );
}
