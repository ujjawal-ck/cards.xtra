/**
 * formatDate — the one date format in the app: "27 Nov 2026" (P2-04).
 * Accepts epoch ms, a Date or an ISO string. Empty string on bad input.
 */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(value: number | string | Date | null | undefined): string {
  if (value === null || value === undefined || value === '') return '';
  const d = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(d.getTime())) return '';
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "Today, 10:12 am" / "Yesterday" / "24 Nov 2026" for recent activity rows. */
export function relativeDay(ms: number, now = Date.now(), time = ''): string {
  const d = new Date(ms);
  const n = new Date(now);
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((startOf(n) - startOf(d)) / 86_400_000);
  if (days === 0) return time ? `Today, ${time}` : 'Today';
  if (days === 1) return 'Yesterday';
  return formatDate(ms);
}
