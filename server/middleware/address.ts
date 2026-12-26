export default defineEventHandler((event) => {
  if (event.method !== "GET" && event.method !== "HEAD") {
    return;
  }

  const address = preferredAddress(useRuntimeConfig().public.siteUrl, getRequestHost(event), event.path);
  if (address) {
    return sendRedirect(event, address, 301);
  }
});
