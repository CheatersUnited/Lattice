export function preferredAddress(siteUrl: string, host: string, path: string): string | null {
  const [pathname = "/", ...query] = path.split("?");
  const trimmed = `/${pathname.replace(/^\/+|\/+$/g, "")}`;
  const isAlias = host.toLowerCase() === `www.${new URL(siteUrl).host}`;
  if (!isAlias && trimmed === pathname) {
    return null;
  }

  return `${siteUrl}${trimmed}${query.length > 0 ? `?${query.join("?")}` : ""}`;
}
