export default defineEventHandler(async (event) => {
  const { games } = await currentCatalog();
  setHeader(event, "Content-Type", "application/xml; charset=utf-8");
  setHeader(event, "Cache-Control", "public, max-age=3600");
  return createSitemap(useRuntimeConfig().public.siteUrl, games);
});
