/** Calendar day, stable for date-only values parsed as UTC midnight. */
export function formatDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}
