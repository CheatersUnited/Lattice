export default defineEventHandler(async (event) => {
  requireSameOrigin(event);
  await callNucleus(event, "/v1/me/sessions/current", "DELETE").catch(() => undefined);
  endSession(event);
  return sendNoContent(event);
});
