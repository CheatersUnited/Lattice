import type { PendingVersion } from "#shared/types/catalog";
import type { SubmittedVersion } from "../../utils/review";

export default defineEventHandler(async (event): Promise<PendingVersion[]> => {
  const [versions, { packs }] = await Promise.all([
    callNucleus<SubmittedVersion[]>(event, "/v1/review"),
    currentCatalog(),
  ]);
  return versions.map((version) => describeVersion(version, packs));
});
