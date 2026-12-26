export default defineEventHandler(async (): Promise<{ id: string; name: string }[]> => {
  try {
    return await $fetch<{ id: string; name: string }[]>("/v1/auth/providers", { baseURL: useRuntimeConfig().nucleusUrl });
  } catch {
    throw createError({ statusCode: 502, message: "The server could not be reached. Try again in a moment." });
  }
});
