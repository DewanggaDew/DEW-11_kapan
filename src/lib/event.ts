import { customAlphabet } from "nanoid";
import { z } from "zod";
import { isValidDate } from "./date";

/** No vowels or lookalike characters, so slugs are hard to misread aloud. */
export const newId = customAlphabet("23456789abcdefghijkmnpqrstuvwxyz", 8);

export const MAX_DATES = 14;

/** The grid spends a column per hour, and 14 is all a phone has room for. */
export const MAX_HOURS = 14;

export const createEventSchema = z
  .object({
    title: z.string().trim().min(1, "Give it a name").max(80),
    dates: z
      .array(z.string().refine(isValidDate, "Bad date"))
      .min(1, "Pick at least one date")
      .max(MAX_DATES, `Pick at most ${MAX_DATES} dates`),
    startHour: z.coerce.number().int().min(0).max(23),
    endHour: z.coerce.number().int().min(1).max(24),
  })
  .refine((v) => v.endHour > v.startHour, {
    message: "End time must be after start time",
    path: ["endHour"],
  })
  .refine((v) => v.endHour - v.startHour <= MAX_HOURS, {
    message: `Keep it to ${MAX_HOURS} hours or less`,
    path: ["endHour"],
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;

/** The hours a grid covers, e.g. 9..23 exclusive -> [9, 10, ... 22]. */
export function hoursOf(startHour: number, endHour: number): number[] {
  return Array.from({ length: endHour - startHour }, (_, i) => startHour + i);
}
