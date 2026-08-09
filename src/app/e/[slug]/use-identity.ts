"use client";

import { useCallback, useSyncExternalStore } from "react";

export type Identity = { id: string; name: string };

const storageKey = (eventId: string) => `kapan:${eventId}`;

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/**
 * Who you are on this event, remembered per device. There are no accounts —
 * localStorage is the whole of it.
 */
export function useIdentity(eventId: string) {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(storageKey(eventId)),
    () => null,
  );

  const remember = useCallback(
    (identity: Identity) => {
      localStorage.setItem(storageKey(eventId), JSON.stringify(identity));
      for (const listener of listeners) listener();
    },
    [eventId],
  );

  return { raw, remember };
}

export function parseIdentity(raw: string | null): Identity | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Identity;
    return parsed?.id && parsed?.name ? parsed : null;
  } catch {
    return null;
  }
}
