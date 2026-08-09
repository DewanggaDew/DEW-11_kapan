/** Stable identifier for one grid cell. Shared by the server and the client. */
export const cellKey = (date: string, hour: number) => `${date}|${hour}`;

export function parseCellKey(key: string): { date: string; hour: number } {
  const [date, hour] = key.split("|");
  return { date, hour: Number(hour) };
}
