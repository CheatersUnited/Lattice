export default defineEventHandler(async (event) => {
  requireSameOrigin(event);
  const { id = "", decision = "" } = getRouterParams(event);
  if (!/^[0-9a-f-]{36}$/.test(id) || !["approve", "reject"].includes(decision)) {
    throw createError({ statusCode: 404, message: "This version does not exist." });
  }

  const reason = decision === "reject" ? String((await readBody<{ reason?: string }>(event))?.reason ?? "") : undefined;
  await callNucleus(event, `/v1/review/${id}/${decision}`, "POST", { reason });
  return sendNoContent(event);
});
