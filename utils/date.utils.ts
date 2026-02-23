export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function uniqueTimestamp(): string {
  return Date.now().toString();
}

export function uniqueName(prefix: string): string {
  return `${prefix}-${uniqueTimestamp()}`;
}
