import type { Game } from "#shared/types/catalog";
import type { Definition, DonationProvider, PublishedPack } from "./definition";
import { buildGames, includedCreator } from "./games";

const catalogAge = 60;
const requestTimeout = 8000;

let latest: { packs: PublishedPack[]; providers: DonationProvider[] } | null = null;

export interface LoadedCatalog {
  complete: boolean;
  packs: PublishedPack[];
  games: Game[];
}

const loadCatalog = defineCachedFunction(
  async (): Promise<LoadedCatalog> => {
    const { nucleusUrl } = useRuntimeConfig();
    let complete = true;
    try {
      const [catalog, providers] = await Promise.all([
        $fetch<{ packs: PublishedPack[] }>("/v1/catalog", { baseURL: nucleusUrl, timeout: requestTimeout }),
        $fetch<DonationProvider[]>("/v1/donation-providers", { baseURL: nucleusUrl, timeout: requestTimeout }),
      ]);
      latest = { packs: catalog.packs, providers };
    } catch (error) {
      console.error("The catalog could not be loaded:", (error as Error).message);
      complete = latest !== null;
    }

    const packs = [...(await loadIncludedPacks()), ...(latest?.packs ?? [])];
    return { complete, packs, games: buildGames(packs, latest?.providers ?? []) };
  },
  { name: "catalog", getKey: () => "all", maxAge: catalogAge, swr: true },
);

export function currentCatalog(): Promise<LoadedCatalog> {
  return loadCatalog();
}

async function loadIncludedPacks(): Promise<PublishedPack[]> {
  const storage = useStorage("assets:cheats");
  const names = (await storage.getKeys()).filter((name) => name.endsWith(".json"));
  return Promise.all(
    names.map(async (name) => ({
      id: `included:${name}`,
      version: 1,
      verified: true,
      updatedAt: null,
      notes: "",
      creator: { id: "included", name: includedCreator, donations: [] },
      definition: (await storage.getItem<Definition>(name))!,
    })),
  );
}
