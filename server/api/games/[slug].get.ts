import type { Game } from "#shared/types/catalog";

export default defineEventHandler(async (event): Promise<Game> => {
  const { games } = await currentCatalog();
  const game = games.find((candidate) => candidate.slug === getRouterParam(event, "slug"));
  if (!game) {
    throw createError({ statusCode: 404, message: "There are no cheats for this game." });
  }

  return game;
});
