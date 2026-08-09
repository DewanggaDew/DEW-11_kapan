/**
 * Which events this device has seen, most recent first. There are no accounts,
 * so this list is the only "my events" that can exist — and losing it costs
 * nothing but the shortcut, since the links themselves still work.
 *
 * Browser-only: every function here touches localStorage.
 */

const KEY = "kapan:recent";
const LIMIT = 12;

export function recentIds(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export function rememberEvent(id: string): void {
  const kept = recentIds().filter((seen) => seen !== id);
  localStorage.setItem(KEY, JSON.stringify([id, ...kept].slice(0, LIMIT)));
}
