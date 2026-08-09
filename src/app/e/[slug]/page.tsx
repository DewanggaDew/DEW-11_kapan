import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { events } from "@/db/schema";
import { formatDate, formatHour } from "@/lib/date";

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

  return (
    <main className="mx-auto w-full max-w-md px-5 py-10">
      <h1 className="text-2xl font-bold tracking-tight">{event.title}</h1>
      <p className="mt-1 text-sm opacity-60">
        {formatHour(event.startHour)}–{formatHour(event.endHour)} WIB
      </p>

      <ul className="mt-6 flex flex-wrap gap-2">
        {event.dates.map((date) => (
          <li
            key={date}
            className="rounded-md border border-black/10 px-2.5 py-1 text-sm dark:border-white/15"
          >
            {formatDate(date)}
          </li>
        ))}
      </ul>
    </main>
  );
}
