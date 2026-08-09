"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { eventSummaries, type EventSummary } from "./actions";
import { dayLabel, formatDate, formatHour } from "@/lib/date";
import { recentIds } from "@/lib/recent";

/**
 * The way back to plans you've already opened. Renders nothing until the
 * device's list is read on the client — on a fresh browser there is nothing
 * here to see.
 */
export function YourPlans() {
  const [plans, setPlans] = useState<EventSummary[]>([]);

  useEffect(() => {
    const ids = recentIds();
    if (ids.length === 0) return;

    let live = true;
    eventSummaries(ids).then((rows) => {
      if (live) setPlans(rows);
    });
    return () => {
      live = false;
    };
  }, []);

  if (plans.length === 0) return null;

  return (
    <section className="mt-14">
      <p className="text-[10px] uppercase tracking-[0.28em] text-pencil">
        your plans
      </p>
      <ul className="mt-3 flex flex-col gap-2.5">
        {plans.map((plan, i) => (
          <li key={plan.id} style={{ rotate: `${(i % 2 ? 1 : -1) * 0.4}deg` }}>
            <Link
              href={`/e/${plan.id}`}
              className="sketch-tag block border-[1.5px] border-ink/40 bg-raised px-4 py-3 transition-colors hover:border-ink"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate font-hand text-lg">
                  {plan.title}
                </span>
                <span className="shrink-0 text-[11px] tracking-[0.14em] text-pencil">
                  {dateSpan(plan.dates)}
                </span>
              </div>
              <p className="mt-1.5 text-xs italic text-pencil">
                {statusLine(plan)}
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs italic text-pencil">
        *remembered on this device only — the links keep working anywhere.
      </p>
    </section>
  );
}

/** "12 Aug" for a single day, "10 Aug — 16 Aug" for a run of them. */
function dateSpan(dates: string[]): string {
  const first = dayLabel(dates[0]);
  const last = dayLabel(dates[dates.length - 1]);
  return first === last ? first : `${first} — ${last}`;
}

function statusLine(plan: EventSummary): string {
  if (plan.finalizedDate !== null && plan.finalizedHour !== null) {
    return `settled — ${formatDate(plan.finalizedDate)}, ${formatHour(plan.finalizedHour)}`;
  }
  if (plan.people === 0) return "nobody in yet";
  return plan.people === 1 ? "1 person in" : `${plan.people} people in`;
}
