export default defineEventHandler((event) => {
  const provider = String(getQuery(event).provider ?? "");
  if (!/^[a-z]+$/.test(provider)) {
    throw createError({ statusCode: 400, message: "Choose how you want to sign in." });
  }

  const { nucleusUrl, public: { siteUrl } } = useRuntimeConfig();
  const parameters = new URLSearchParams({ ...startLogin(event), redirect: `${siteUrl}/api/session/callback` });
  return sendRedirect(event, `${nucleusUrl}/v1/auth/${provider}/start?${parameters}`, 303);
});
