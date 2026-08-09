/**
 * Calendar-date helpers. A "date" here is always a "YYYY-MM-DD" string in
 * Jakarta wall-clock terms — it is never an instant, so these helpers do no
 * timezone conversion. The only place the real clock is consulted is
 * todayWIB().
 */

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const jakartaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Today's calendar date in Jakarta, regardless of where this code runs. */
export function todayWIB(): string {
  return jakartaDate.format(new Date());
}

function parse(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDays(date: string, days: number): string {
  const dt = parse(date);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

/** 0 = Monday, 6 = Sunday. */
export function weekdayIndex(date: string): number {
  return (parse(date).getUTCDay() + 6) % 7;
}

export function isValidDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && parse(date).toISOString().slice(0, 10) === date;
}

/** "Sat 16 Aug" */
export function formatDate(date: string): string {
  const dt = parse(date);
  return `${WEEKDAYS[weekdayIndex(date)]} ${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`;
}

/** "Sat" */
export function weekdayLabel(date: string): string {
  return WEEKDAYS[weekdayIndex(date)];
}

/** "16 Aug" */
export function dayLabel(date: string): string {
  const dt = parse(date);
  return `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`;
}

/** "August 2026" */
export function monthLabel(date: string): string {
  const dt = parse(date);
  const full = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return `${full[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
}

/** "19:00" */
export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}
