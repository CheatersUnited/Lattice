import type { CreatorProfile } from "#shared/types/catalog";

export default defineEventHandler(async (event): Promise<CreatorProfile> => {
  const { games } = await currentCatalog();
  const profile = findCreator(games, getRouterParam(event, "name", { decode: true }) ?? "");
  if (!profile) {
    throw createError({ statusCode: 404, message: "This creator has not published any cheats." });
  }

  return profile;
});
