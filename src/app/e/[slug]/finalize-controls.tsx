"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { clearFinalSlot, finalizeSlot } from "./actions";

export function LockButton({
  eventId,
  date,
  hour,
}: {
  eventId: string;
  date: string;
  hour: number;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await finalizeSlot(eventId, date, hour);
            if ("error" in result) return setError(result.error);
            router.refresh();
          })
        }
        className="sketch-tag shrink-0 border-[1.5px] border-ink/50 px-2.5 py-1 font-hand text-[13px] text-ink-soft hover:border-sage hover:text-ink disabled:text-pencil"
      >
        {pending ? "…" : "lock it in"}
      </button>
      {error && <p className="mt-1 text-xs italic text-clay">*{error}</p>}
    </>
  );
}

export function UndoButton({ eventId }: { eventId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await clearFinalSlot(eventId);
          router.refresh();
        })
      }
      className="font-hand text-[13px] text-pencil underline decoration-dotted underline-offset-4 hover:text-ink"
    >
      {pending ? "…" : "not settled after all?"}
    </button>
  );
}
