const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function formatDate(date: string): string {
  return dateFormat.format(new Date(date));
}

export function formatSize(bytes: number): string {
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}

export function countCheats(count: number): string {
  return count === 1 ? "1 cheat" : `${count} cheats`;
}
