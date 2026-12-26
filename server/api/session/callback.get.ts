const problems = new Set(["access_denied", "banned", "login_failed"]);

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const verifier = finishLogin(event, String(query.state ?? ""));
  if (!verifier || !query.code) {
    const problem = String(query.error ?? "");
    return sendRedirect(event, `/review?problem=${problems.has(problem) ? problem : "login_failed"}`, 303);
  }

  try {
    await redeemCode(event, String(query.code), verifier);
  } catch {
    return sendRedirect(event, "/review?problem=login_failed", 303);
  }

  return sendRedirect(event, "/review", 303);
});
