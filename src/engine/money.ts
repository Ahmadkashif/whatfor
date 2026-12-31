/** Money is whole cents everywhere. */
export const dollars = (c: number) => `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
/** Reads "1,200", "$1200.50" and "1200.5". Null when it is no amount. */
export function cents(text: string): number | null {
  const t = text.trim().replace(/^\$\s*/, "");
  if (!/^(\d{1,3}(,\d{3})+|\d+)(\.\d{1,2})?$/.test(t)) return null;
  return Math.round(Number(t.replaceAll(",", "")) * 100);
}
