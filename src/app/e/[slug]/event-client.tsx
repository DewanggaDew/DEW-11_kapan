"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AvailabilityGrid } from "./availability-grid";
import { joinEvent, saveAvailability } from "./actions";
import { parseIdentity, useIdentity, type Identity } from "./use-identity";
import { parseCellKey } from "@/lib/cells";

export function EventClient({
  eventId,
  dates,
  hours,
  roster,
  marksByParticipant,
  readOnly = false,
}: {
  eventId: string;
  dates: string[];
  hours: number[];
  roster: { id: string; name: string }[];
  /** Every participant's marks, so the client can pick out its own row. */
  marksByParticipant: Record<string, string[]>;
  /** Once a slot is locked in, the grid is just a record of how you got there. */
  readOnly?: boolean;
}) {
  const router = useRouter();
  const { raw, remember } = useIdentity(eventId);

  const stored = useMemo(() => parseIdentity(raw), [raw]);
  // A remembered row can be gone if the event was rebuilt — then you rejoin.
  const me = stored && roster.some((p) => p.id === stored.id) ? stored : null;

  // No realtime: freshness comes from re-reading when you come back to the tab.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  const others = useMemo(() => {
    const counts = new Map<string, number>();
    for (const [participantId, keys] of Object.entries(marksByParticipant)) {
      if (participantId === me?.id) continue;
      for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [marksByParticipant, me?.id]);

  const otherCount = roster.length - (me ? 1 : 0);

  const [mine, setMine] = useState<Set<string>>(new Set());
  const [syncedFor, setSyncedFor] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();

  // Load this participant's saved marks the first time we know who they are.
  if (me && syncedFor !== me.id) {
    setSyncedFor(me.id);
    setMine(new Set(marksByParticipant[me.id] ?? []));
  }

  // A drag commits on pointerup, a render later, so it can just read `mine`.
  // A tap changes and commits in the same tick, and has to pass its own set.
  const commit = useCallback(
    (next?: Set<string>) => {
      if (!me) return;
      const cells = [...(next ?? mine)].map(parseCellKey);
      startSaving(async () => {
        const result = await saveAvailability(eventId, me.id, cells);
        setStatus("error" in result ? result.error : "saved");
        if (!("error" in result)) router.refresh();
      });
    },
    [eventId, me, mine, router],
  );

  if (!me && !readOnly) {
    return <JoinForm eventId={eventId} onJoined={remember} />;
  }

  return (
    <div className="mt-7">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <p className="text-[10px] uppercase tracking-[0.22em] text-pencil">
          {readOnly
            ? "how it landed"
            : "drag to mark when you're free — or tap a day"}
        </p>
        <p className="font-hand text-[13px] text-ink-soft">
          {saving ? "saving…" : (status ?? me?.name)}
        </p>
      </div>

      <AvailabilityGrid
        dates={dates}
        hours={hours}
        mine={mine}
        others={others}
        otherCount={otherCount}
        onChange={setMine}
        onCommit={commit}
        readOnly={readOnly}
      />

      <p className="mt-3 text-xs italic text-pencil">
        {otherCount === 0
          ? "*nobody else yet — send them the link."
          : `*filled in is you, green shading is the other ${otherCount === 1 ? "person" : `${otherCount} people`}.`}
      </p>
    </div>
  );
}

function JoinForm({
  eventId,
  onJoined,
}: {
  eventId: string;
  onJoined: (identity: Identity) => void;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await joinEvent(eventId, name);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      onJoined({ id: result.participantId, name: result.name });
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="mt-7 flex flex-col gap-3">
      <label className="text-[10px] uppercase tracking-[0.22em] text-pencil">
        first, who are you?
      </label>
      <div>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          required
          placeholder="Your name"
          className="peer w-full bg-transparent px-1 pb-1.5 font-hand text-xl outline-none placeholder:text-pencil/70"
        />
        <span
          aria-hidden
          className="rule-sketch block text-ink/70 peer-focus:text-sage"
        />
      </div>

      <p className="text-xs italic text-pencil">
        *same name on another device picks your row back up.
      </p>

      {error && <p className="text-sm italic text-clay">*{error}</p>}

      <button
        type="submit"
        disabled={pending || name.trim() === ""}
        className="sketch-tag self-start border-[1.5px] border-ink bg-ink px-4 py-2.5 font-hand text-lg text-paper shadow-[3px_3px_0_var(--pencil)] disabled:border-faint disabled:bg-transparent disabled:text-pencil disabled:shadow-none"
      >
        {pending ? "…" : "That's me"}
      </button>
    </form>
  );
}
