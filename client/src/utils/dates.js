// "2026-12-14T00:00:00.000Z" -> "14 Dec 2026"
export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Date value -> "YYYY-MM-DD" for <input type="date">
export function toInputDate(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : '';
}

// Whole days from today until the given date (negative = past).
export function daysUntil(value) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(value);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / (24 * 60 * 60 * 1000));
}
