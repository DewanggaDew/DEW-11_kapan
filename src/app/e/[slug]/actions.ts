"use server";

import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { events, marks, participants } from "@/db/schema";
import { newId } from "@/lib/event";

const nameSchema = z.string().trim().min(1, "Type your name").max(40);

export type JoinResult =
  | { participantId: string; name: string; returning: boolean }
  | { error: string };

/**
 * Claims a row on this event by name. An existing name is not an error — it is
 * how you pick your row back up on another device. Two different people with
 * the same name will collide; the UI says so and asks for a last initial.
 */
export async function joinEvent(
  eventId: string,
  rawName: string,
): Promise<JoinResult> {
  const parsed = nameSchema.safeParse(rawName);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const name = parsed.data;

  const existing = await db.query.participants.findFirst({
    where: and(
      eq(participants.eventId, eventId),
      sql`lower(${participants.name}) = lower(${name})`,
    ),
  });
  if (existing) {
    return { participantId: existing.id, name: existing.name, returning: true };
  }

  const id = newId();
  try {
    await db.insert(participants).values({ id, eventId, name });
  } catch {
    // Lost a race against another tab claiming the same name — take that row.
    const raced = await db.query.participants.findFirst({
      where: and(
        eq(participants.eventId, eventId),
        sql`lower(${participants.name}) = lower(${name})`,
      ),
    });
    if (!raced) return { error: "Could not join, try again" };
    return { participantId: raced.id, name: raced.name, returning: true };
  }

  return { participantId: id, name, returning: false };
}

/**
 * Anyone holding the link can lock a slot in, and anyone can undo it. The link
 * is the trust boundary — see the identity decision in the README.
 */
export async function finalizeSlot(
  eventId: string,
  date: string,
  hour: number,
): Promise<{ ok: true } | { error: string }> {
  const event = await db.query.events.findFirst({
    where: eq(events.id, eventId),
  });
  if (!event) return { error: "Event not found" };
  if (!event.dates.includes(date)) return { error: "Not a date on this event" };
  if (!Number.isInteger(hour) || hour < event.startHour || hour >= event.endHour) {
    return { error: "Outside this event's hours" };
  }

  await db
    .update(events)
    .set({ finalizedDate: date, finalizedHour: hour })
    .where(eq(events.id, eventId));

  return { ok: true };
}

export async function clearFinalSlot(
  eventId: string,
): Promise<{ ok: true } | { error: string }> {
  await db
    .update(events)
    .set({ finalizedDate: null, finalizedHour: null })
    .where(eq(events.id, eventId));

  return { ok: true };
}

const cellsSchema = z
  .array(
    z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      hour: z.number().int().min(0).max(23),
    }),
  )
  .max(14 * 24);

export async function saveAvailability(
  eventId: string,
  participantId: string,
  cells: { date: string; hour: number }[],
): Promise<{ ok: true } | { error: string }> {
  const parsed = cellsSchema.safeParse(cells);
  if (!parsed.success) return { error: "Bad availability data" };

  const owner = await db.query.participants.findFirst({
    where: and(
      eq(participants.id, participantId),
      eq(participants.eventId, eventId),
    ),
  });
  if (!owner) return { error: "Unknown participant" };

  await db.transaction(async (tx) => {
    await tx.delete(marks).where(eq(marks.participantId, participantId));
    if (parsed.data.length > 0) {
      await tx.insert(marks).values(
        parsed.data.map((cell) => ({
          participantId,
          date: cell.date,
          hour: cell.hour,
        })),
      );
    }
  });

  return { ok: true };
}
