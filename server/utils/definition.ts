export interface Location {
  module?: string;
  signature?: string;
  sha256?: string;
  offset?: number;
}

export interface CheatDefinition {
  id: string;
  name: string;
  description?: string;
  category?: string;
  value?: { location: Location };
  patch?: { location: Location; original: string; replacement: string };
}

export interface Definition {
  game: { name: string; executable: string; steamAppId?: number };
  builds?: { label: string }[];
  cheats: CheatDefinition[];
}

export interface PublishedPack {
  id: string;
  version: number;
  verified: boolean;
  updatedAt: string | null;
  notes: string;
  creator: { id: string; name: string; donations: { provider: string; handle: string }[] };
  definition: Definition;
}

export interface DonationProvider {
  id: string;
  name: string;
  page: string;
}
