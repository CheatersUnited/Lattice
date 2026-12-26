<script setup lang="ts">
import type { Cheat, Game } from "#shared/types/catalog";

const route = useRoute();
const { data, error } = await useFetch<Game>(() => `/api/games/${encodeURIComponent(String(route.params.slug))}`);
if (error.value) {
  throw createError({ statusCode: error.value.statusCode, fatal: true });
}

const game = computed(() => data.value!);

function groupByCategory(cheats: Cheat[]): [string, Cheat[]][] {
  const grouped = new Map<string, Cheat[]>();
  for (const cheat of cheats) {
    grouped.set(cheat.category, [...(grouped.get(cheat.category) ?? []), cheat]);
  }

  return [...grouped];
}

const { siteUrl } = useRuntimeConfig().public;
useSeoMeta({
  title: () => `${game.value.name} cheats and trainer`,
  ogTitle: () => `Free cheats for ${game.value.name}`,
  ogImage: () => (game.value.artwork ? `${siteUrl}${game.value.artwork}/hero` : `${siteUrl}/preview.png`),
  robots: () => (game.value.verified ? "index, follow" : "noindex"),
  description: () => `Free cheats for ${game.value.name} on Windows and Linux: ${game.value.packs[0]!.cheats.slice(0, 5).map((cheat) => cheat.name).join(", ")}.`,
});
useStructuredData(() => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Games", item: `${siteUrl}/games` },
    { "@type": "ListItem", position: 2, name: game.value.name, item: `${siteUrl}/games/${game.value.slug}` },
  ],
}));
</script>

<template>
  <div>
    <header :class="{ pictured: game.artwork }">
      <div v-if="game.artwork" class="picture"><img :src="`${game.artwork}/hero`" alt="" /></div>
      <div class="page">
        <h1>{{ game.name }} <span class="topic">cheats</span></h1>
        <p>Open Hexolium and start the game. The cheats appear on their own.</p>
        <NuxtLink class="primary" to="/#download">Get Hexolium</NuxtLink>
      </div>
    </header>
    <div class="page packs">
      <section v-for="pack in game.packs" :key="pack.id" class="panel">
        <div class="maker">
          <h2>
            <span class="by">Cheats by</span>
            <NuxtLink :to="`/creators/${encodeURIComponent(pack.creator.name)}`">{{ pack.creator.name }}</NuxtLink>
            <VerifiedMark v-if="pack.verified" />
          </h2>
          <p v-if="!pack.verified" class="warning">Not verified yet. Allow unverified cheats in the settings of Hexolium to use them.</p>
          <p v-if="pack.linuxOnly" class="muted">Only for the native Linux version of the game.</p>
          <DonationLinks :creator="pack.creator" />
        </div>
        <div v-for="[category, cheats] in groupByCategory(pack.cheats)" :key="category" class="category">
          <h3>{{ category }}</h3>
          <ul>
            <li v-for="(cheat, index) in cheats" :key="index">
              <strong>{{ cheat.name }}</strong>
              <p v-if="cheat.description" class="muted">{{ cheat.description }}</p>
            </li>
          </ul>
        </div>
        <p v-if="pack.notes" class="notes">{{ pack.notes }}</p>
        <p class="tested muted">
          Tested with {{ pack.builds.join(", ") }}.
          <template v-if="pack.updatedAt">Last updated on {{ formatDate(pack.updatedAt) }}.</template>
          <template v-else>Included with Hexolium.</template>
        </p>
      </section>
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "~/assets/styles/tokens" as *;

header {
  position: relative;
  padding: clamp(48px, 8vw, 90px) 0 40px;
  text-shadow: 0 1px 14px #000, 0 0 4px #000;

  &.pictured {
    display: flex;
    align-items: flex-end;
    min-height: clamp(340px, 46vw, 540px);
  }

  .page {
    position: relative;
  }

  p {
    margin: 16px 0 24px;
  }
}

.topic {
  color: $green;
}

.picture {
  position: absolute;
  inset: 0;
  isolation: isolate;
  mask: linear-gradient(rgba(#000, 0.85), rgba(#000, 0.6) 45%, rgba(#000, 0.22) 78%, transparent);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 25%;
    filter: contrast(1.1) saturate(0.8);
  }

  &::after {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(120% 90% at 50% 0, transparent 30%, rgba(#000, 0.55)),
      linear-gradient(100deg, #56781a, #1b7a54 48%, #167080);
    mix-blend-mode: multiply;
    opacity: 0.88;
    content: "";
  }
}

.packs {
  display: grid;
  gap: 26px;
}

.panel {
  padding: clamp(22px, 4vw, 40px);
}

.maker {
  display: grid;
  gap: 8px;

  h2 {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
    font-size: clamp(21px, 3vw, 27px);
  }

  .by {
    font-weight: 500;
  }
}

.category {
  margin-top: 30px;

  h3 {
    padding-bottom: 10px;
    border-bottom: 1px solid;
    border-image: $neon 1;
  }

  li {
    padding: 14px 0;
    border-bottom: 1px solid $line;
  }

  p {
    max-width: 70ch;
  }
}

.notes,
.tested {
  max-width: 75ch;
  margin-top: 22px;
  overflow-wrap: anywhere;
}

.notes {
  white-space: pre-line;
}

.tested {
  font-size: 15px;
}
</style>
