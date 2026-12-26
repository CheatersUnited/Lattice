const files: Record<string, string> = { cover: "library_600x900.jpg", hero: "library_hero.jpg" };
const artworkAge = 7 * 24 * 60 * 60;
const missingAge = 60 * 60;
const maximumSize = 4 << 20;

const loadArtwork = defineCachedFunction(
  async (appId: number, file: string): Promise<{ image: string }> => {
    const address = `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/${file}`;
    const response = await fetch(address, { signal: AbortSignal.timeout(10_000) });
    const content = response.ok ? Buffer.from(await response.arrayBuffer()) : Buffer.alloc(0);
    const usable = response.headers.get("content-type")?.startsWith("image/jpeg") && content.length <= maximumSize;
    return { image: usable ? content.toString("base64") : "" };
  },
  { name: "artwork", getKey: (appId: number, file: string) => `${appId}-${file}`, maxAge: artworkAge },
);

export default defineEventHandler(async (event) => {
  const file = files[getRouterParam(event, "kind") ?? ""];
  const appId = Number(getRouterParam(event, "appId"));
  const { games } = await currentCatalog();
  if (!file || !games.some((game) => game.appId > 0 && game.appId === appId)) {
    throw createError({ statusCode: 404, message: "This picture does not exist." });
  }

  const { image } = await loadArtwork(appId, file);
  if (image === "") {
    setHeader(event, "Cache-Control", `public, max-age=${missingAge}`);
    throw createError({ statusCode: 404, message: "This picture does not exist." });
  }

  setHeader(event, "Content-Type", "image/jpeg");
  setHeader(event, "Cache-Control", `public, max-age=${artworkAge}`);
  return Buffer.from(image, "base64");
});
