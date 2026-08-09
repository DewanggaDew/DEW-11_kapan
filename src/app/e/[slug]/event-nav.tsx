"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { rememberEvent } from "@/lib/recent";

/**
 * The chrome around an event: the way back, and the link to hand out. It is
 * also where the visit is written to this device's list — every route to an
 * event lands on this page, creating one included.
 */
export function EventNav({ eventId }: { eventId: string }) {
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => rememberEvent(eventId), [eventId]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNote("copied");
    } catch {
      // Clipboard needs a secure context; the URL bar is the fallback.
      setNote("use the URL bar");
    }
    setTimeout(() => setNote(null), 1800);
  }

  return (
    <nav className="mb-8 flex items-baseline justify-between gap-4">
      <Link
        href="/"
        className="font-hand text-lg text-ink-soft transition-colors hover:text-ink"
      >
        ← kapan?
      </Link>
      <button
        type="button"
        onClick={copy}
        className="sketch-tag shrink-0 border-[1.5px] border-ink/50 px-2.5 py-1 font-hand text-[13px] text-ink-soft transition-colors hover:border-sage hover:text-ink"
      >
        {note ?? "copy link"}
      </button>
    </nav>
  );
}
