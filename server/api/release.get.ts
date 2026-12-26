import { FetchError } from "ofetch";
import type { Release } from "#shared/types/catalog";
import type { PublishedRelease } from "../utils/releases";

const releaseAge = 600;

const loadRelease = defineCachedFunction(
  async (repository: string): Promise<{ release: Release | null }> => {
    try {
      const release = await $fetch<PublishedRelease>(`https://api.github.com/repos/${repository}/releases/latest`, {
        headers: { "User-Agent": "Lattice" },
      });
      return { release: describeRelease(release) };
    } catch (error) {
      if (!(error instanceof FetchError) || error.statusCode !== 404) {
        console.error("The latest release could not be loaded:", (error as Error).message);
      }

      return { release: null };
    }
  },
  { name: "release", getKey: () => "latest", maxAge: releaseAge, swr: true },
);

export default defineEventHandler(async (): Promise<Release | null> => {
  return (await loadRelease(useRuntimeConfig().githubRepository)).release;
});
