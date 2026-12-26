export function problemOf(error: unknown): string {
  const message = (error as { data?: { message?: string } } | null)?.data?.message;
  return message ?? "The server could not be reached. Try again in a moment.";
}
