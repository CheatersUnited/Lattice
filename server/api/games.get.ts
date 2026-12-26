import type { GameList } from "#shared/types/catalog";

export default defineEventHandler(async (): Promise<GameList> => {
  const { complete, games } = await currentCatalog();
  return { complete, games: games.map(summarize) };
});
