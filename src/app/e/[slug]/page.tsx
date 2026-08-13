import { eq, inArray } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { events, marks, participants } from "@/db/schema";
import { formatDate, formatDateLong, formatHour, monthLabel } from "@/lib/date";
import { hoursOf } from "@/lib/event";
import { cellKey } from "@/lib/cells";
import { missingLabel, rankSlots } from "@/lib/overlap";
import { Doodles } from "../../doodles";
import { EventClient } from "./event-client";
import { EventNav } from "./event-nav";
import { LockButton, UndoButton } from "./finalize-controls";

export const dynamic = "force-dynamic";

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await db.query.events.findFirst({
    where: eq(events.id, slug),
  });

  if (!event) notFound();

  const roster = await db
    .select()
    .from(participants)
    .where(eq(participants.eventId, event.id));

  const allMarks = roster.length
    ? await db
        .select()
        .from(marks)
        .where(
          inArray(
            marks.participantId,
            roster.map((p) => p.id),
          ),
        )
    : [];

  const marksByParticipant: Record<string, string[]> = {};
  for (const mark of allMarks) {
    (marksByParticipant[mark.participantId] ??= []).push(
      cellKey(mark.date, mark.hour),
    );
  }

  const hours = hoursOf(event.startHour, event.endHour);
  const best = rankSlots(event.dates, hours, roster, marksByParticipant).slice(
    0,
    3,
  );

  // Which month(s) the grid rows live in — the rows themselves only have room
  // for the day number on a phone.
  const firstMonth = monthLabel(event.dates[0]);
  const lastMonth = monthLabel(event.dates[event.dates.length - 1]);
  const months =
    firstMonth === lastMonth ? firstMonth : `${firstMonth} — ${lastMonth}`;

  const settled =
    event.finalizedDate !== null && event.finalizedHour !== null
      ? { date: event.finalizedDate, hour: event.finalizedHour }
      : null;

  return (
    <div className="relative min-h-screen w-full">
      <Doodles />
      {/* The card widens at `sm` too: the grid gives up its breakout margin
          there, so without a step it would get narrower as the screen grew. */}
      <main className="relative mx-auto w-full max-w-md px-6 py-12 sm:max-w-xl md:max-w-3xl">
        <EventNav eventId={event.id} />

        {settled && (
          <section className="mb-8">
            <p className="text-[10px] uppercase tracking-[0.28em] text-sage">
              it&apos;s settled
            </p>
            <p className="mt-3 font-hand text-4xl leading-tight">
              {formatDateLong(settled.date)}
            </p>
            <p className="mt-1 font-hand text-4xl leading-tight">
              {formatHour(settled.hour)}
              <span className="ml-2 text-lg text-pencil">WIB</span>
            </p>
            <span aria-hidden className="rule-sketch mt-3 block w-40 text-sage" />
            <div className="mt-4">
              <UndoButton eventId={event.id} />
            </div>
          </section>
        )}

        {/* No card on a phone. The drawn box is decoration, and its border and
            padding cost the grid ~48px of the little width a phone has — on
            that screen a usable selector beats a nice frame around a cramped
            one. From `sm` there is room for both. */}
        <article className="sm:sketch-box sm:bg-raised sm:px-7 sm:py-8 md:px-10 md:py-9">
          <h1 className="mt-3 text-3xl leading-tight">{event.title}</h1>
          <span aria-hidden className="rule-sketch mt-3 block w-32 text-ink/70" />

          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
            <p className="font-hand text-lg">
              {formatHour(event.startHour)}–{formatHour(event.endHour)}
              <span className="ml-2 text-sm text-pencil">WIB</span>
            </p>
            <p className="text-lg uppercase tracking-[0.22em] font-hand">
              {months}
            </p>
          </div>

          <EventClient
            eventId={event.id}
            dates={event.dates}
            hours={hours}
            roster={roster.map((p) => ({ id: p.id, name: p.name }))}
            marksByParticipant={marksByParticipant}
            readOnly={settled !== null}
          />
        </article>

        {!settled && best.length > 0 && (
          <section className="mt-8">
            <p className="text-[10px] uppercase tracking-[0.28em] text-pencil">
              best so far
            </p>
            <ol className="mt-3 flex flex-col gap-2.5 md:grid md:grid-cols-3 md:gap-3">
              {best.map((slot, i) => (
                <li
                  key={cellKey(slot.date, slot.hour)}
                  style={{ rotate: `${(i % 2 ? 1 : -1) * 0.4}deg` }}
                  className="sketch-tag border-[1.5px] border-ink/40 bg-raised px-4 py-3"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-hand text-lg">
                      {formatDate(slot.date)}, {formatHour(slot.hour)}
                    </span>
                    <span className="shrink-0 text-[11px] tracking-[0.14em] text-pencil">
                      {slot.free.length}/{roster.length}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-3">
                    <p className="text-xs italic text-pencil">
                      {missingLabel(slot.missing)}
                    </p>
                    <LockButton
                      eventId={event.id}
                      date={slot.date}
                      hour={slot.hour}
                    />
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        <p className="mt-5 px-1 text-xs italic text-pencil">
          *all times are Jakarta wall clock.
        </p>
      </main>
    </div>
  );
}
