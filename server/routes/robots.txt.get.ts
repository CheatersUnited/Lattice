export default defineEventHandler((event) => {
  setHeader(event, "Content-Type", "text/plain; charset=utf-8");
  return `User-agent: *\nDisallow: /api/\n\nSitemap: ${useRuntimeConfig().public.siteUrl}/sitemap.xml\n`;
});
