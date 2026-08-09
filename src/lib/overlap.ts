import { cellKey } from "./cells";

export type Slot = {
  date: string;
  hour: number;
  free: string[];
  missing: string[];
};

/**
 * Every slot at least one person can make, best first. Ties break towards the
 * earlier slot, so "soonest of the equally good options" wins.
 */
export function rankSlots(
  dates: string[],
  hours: number[],
  roster: { id: string; name: string }[],
  marksByParticipant: Record<string, string[]>,
): Slot[] {
  const freeAt = new Map<string, Set<string>>();
  for (const [participantId, keys] of Object.entries(marksByParticipant)) {
    for (const key of keys) {
      let set = freeAt.get(key);
      if (!set) freeAt.set(key, (set = new Set()));
      set.add(participantId);
    }
  }

  const slots: Slot[] = [];
  for (const date of dates) {
    for (const hour of hours) {
      const ids = freeAt.get(cellKey(date, hour));
      if (!ids || ids.size === 0) continue;
      slots.push({
        date,
        hour,
        free: roster.filter((p) => ids.has(p.id)).map((p) => p.name),
        missing: roster.filter((p) => !ids.has(p.id)).map((p) => p.name),
      });
    }
  }

  return slots.sort(
    (a, b) =>
      b.free.length - a.free.length ||
      a.date.localeCompare(b.date) ||
      a.hour - b.hour,
  );
}

/** "everyone", "missing Rina", "missing Rina +2" */
export function missingLabel(missing: string[]): string {
  if (missing.length === 0) return "everyone";
  if (missing.length <= 2) return `missing ${missing.join(" & ")}`;
  return `missing ${missing[0]} +${missing.length - 1}`;
}
