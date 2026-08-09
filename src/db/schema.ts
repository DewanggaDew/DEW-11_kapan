import { sql } from "drizzle-orm";
import {
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * All times are Jakarta (WIB) wall-clock. Dates are stored as "YYYY-MM-DD"
 * strings and hours as integers 0-23 — never as instants, so nothing is ever
 * converted between zones.
 */
export const events = pgTable("events", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  /** Candidate dates, "YYYY-MM-DD", ascending. Max 14. */
  dates: text("dates").array().notNull(),
  /** Grid hour window: startHour inclusive, endHour exclusive. */
  startHour: integer("start_hour").notNull(),
  endHour: integer("end_hour").notNull(),
  finalizedDate: text("finalized_date"),
  finalizedHour: integer("finalized_hour"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const participants = pgTable(
  "participants",
  {
    id: text("id").primaryKey(),
    eventId: text("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("participants_event_name_idx").on(
      t.eventId,
      sql`lower(${t.name})`,
    ),
  ],
);

/** One row per hour a participant is free. Absence of a row means "not free". */
export const marks = pgTable(
  "marks",
  {
    participantId: text("participant_id")
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
    date: text("date").notNull(),
    hour: integer("hour").notNull(),
  },
  (t) => [primaryKey({ columns: [t.participantId, t.date, t.hour] })],
);

export type Event = typeof events.$inferSelect;
export type Participant = typeof participants.$inferSelect;
export type Mark = typeof marks.$inferSelect;
