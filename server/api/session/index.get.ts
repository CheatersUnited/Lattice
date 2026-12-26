import type { Account } from "#shared/types/catalog";

export default defineEventHandler(async (event): Promise<Account | null> => {
  if (!hasSession(event)) {
    return null;
  }

  try {
    const { name, moderator } = await callNucleus<Account>(event, "/v1/me");
    return { name, moderator };
  } catch (error) {
    if ((error as { statusCode?: number }).statusCode === 401) {
      return null;
    }

    throw error;
  }
});
