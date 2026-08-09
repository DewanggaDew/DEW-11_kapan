"use server";

import { redirect } from "next/navigation";
import { db } from "@/db";
import { events } from "@/db/schema";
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
