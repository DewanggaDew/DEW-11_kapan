"use server";

import { count, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { events, participants } from "@/db/schema";
import { createEventSchema, newId } from "@/lib/event";

export type ActionState = { error?: string };

export async function createEvent(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = createEventSchema.safeParse({
    title: formData.get("title"),
    dates: formData.getAll("date"),
    startHour: formData.get("startHour"),
    endHour: formData.get("endHour"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const id = newId();
  await db.insert(events).values({
    id,
    title: parsed.data.title,
    dates: [...parsed.data.dates].sort(),
    startHour: parsed.data.startHour,
    endHour: parsed.data.endHour,
  });

  redirect(`/e/${id}`);
}

export type EventSummary = {
  id: string;
  title: string;
  dates: string[];
  finalizedDate: string | null;
  finalizedHour: number | null;
  people: number;
};

const recentSchema = z.array(z.string().min(1).max(32)).max(12);

/**
 * Summaries for the events a device remembers. The ids come from the client
 * because nothing on the server knows who "you" are — and holding an id is
 * already the whole of the permission to read an event.
 */
export async function eventSummaries(ids: string[]): Promise<EventSummary[]> {
  const parsed = recentSchema.safeParse(ids);
  if (!parsed.success || parsed.data.length === 0) return [];

  const rows = await db
    .select({
      id: events.id,
      title: events.title,
      dates: events.dates,
      finalizedDate: events.finalizedDate,
      finalizedHour: events.finalizedHour,
    })
    .from(events)
    .where(inArray(events.id, parsed.data));

  const counts = await db
    .select({ eventId: participants.eventId, people: count() })
    .from(participants)
    .where(inArray(participants.eventId, parsed.data))
    .groupBy(participants.eventId);

  const peopleByEvent = new Map(counts.map((row) => [row.eventId, row.people]));
  const byId = new Map(rows.map((row) => [row.id, row]));

  // The client sends them in recency order; keep it, and drop any that are gone.
  return parsed.data.flatMap((id) => {
    const row = byId.get(id);
    return row ? [{ ...row, people: peopleByEvent.get(id) ?? 0 }] : [];
  });
}
