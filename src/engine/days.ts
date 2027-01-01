/** Days are written 2026-03-14 everywhere. */
const DAY = 86_400_000;
export const today = (zone: string, now = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
/** A moment on the company's own clock, such as Jan 14, 2027, 7:00 PM CST. */
export const sayTime = (at: string, zone: string) => new Date(at).toLocaleString("en-US", { timeZone: zone, month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00Z`) + n * DAY).toISOString().slice(0, 10);
export const between = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00Z`) - Date.parse(`${from}T00:00Z`)) / DAY);
export const sayDay = (day: string) => new Date(`${day}T00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: "numeric" });
export const sayMonth = (month: string) => new Date(`${month}-01T00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", year: "numeric" });
const real = (y: number, m: number, d: number) => { const t = new Date(Date.UTC(y, m - 1, d)); return y >= 1990 && y < 2100 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : null; };
/** Reads 2026-03-14, 3/14/2026, 3/14/26 and 20260314, with or without a time after it. Null when it is no day. */
export function readDay(text: string): string | null {
  const t = text.trim().replace(/[T\s]\d{1,2}:\d{2}.*$/, "");
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t) ?? /^(\d{4})(\d{2})(\d{2})$/.exec(t);
  if (m) return real(+m[1]!, +m[2]!, +m[3]!);
  m = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4}|\d{2})$/.exec(t);
  return m ? real(m[3]!.length === 2 ? 2000 + +m[3]! : +m[3]!, +m[1]!, +m[2]!) : null;
}
