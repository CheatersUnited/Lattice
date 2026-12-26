<script setup lang="ts">
const route = useRoute();
const router = useRouter();
const { data, error } = await useFetch("/api/games");

const search = ref(String(route.query.search ?? ""));
const showUnverified = ref(route.query.unverified === "yes");

const matching = computed(() => {
  const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
  return (data.value?.games ?? []).filter((game) => {
    const text = `${game.name} ${game.creators.join(" ")}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
});
const visible = computed(() => matching.value.filter((game) => game.verified || showUnverified.value));
const hidden = computed(() => matching.value.length - visible.value.length);

watch([search, showUnverified], () => {
  router.replace({
    query: { search: search.value || undefined, unverified: showUnverified.value ? "yes" : undefined },
  });
});

useSeoMeta({
  title: "Games with free cheats",
  ogTitle: "Games with free cheats",
  description: "Find free cheats and trainers for your singleplayer games on Windows and Linux, checked by moderators.",
});
</script>

<template>
  <div class="page games">
    <h1>Games</h1>
    <div class="filters">
      <input v-model="search" class="field" type="search" placeholder="Search for a game or creator" aria-label="Search for a game or creator" />
      <label><input v-model="showUnverified" type="checkbox" />Show unverified cheats</label>
    </div>
    <p v-if="showUnverified" class="notice warning">Nobody has checked unverified cheats yet. They may not work or crash your game.</p>
    <p v-if="error || data?.complete === false" class="notice warning" role="status">The full list cannot be loaded right now. Try again in a few minutes.</p>
    <GameGrid v-if="visible.length > 0" :games="visible" />
    <div v-else class="panel" role="status">
      <p v-if="search">No {{ showUnverified ? "" : "verified " }}cheats match "{{ search }}".</p>
      <p v-else>There are no {{ showUnverified ? "" : "verified " }}cheats yet.</p>
    </div>
    <p v-if="hidden > 0" class="hidden">
      {{ hidden === 1 ? "1 more game has" : `${hidden} more games have` }} only unverified cheats.
    </p>
  </div>
</template>

<style scoped lang="scss">
@use "~/assets/styles/tokens" as *;

.games {
  padding-top: clamp(36px, 6vw, 64px);
}

.filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 28px;
  margin: 28px 0 32px;

  .field {
    flex: 1 1 280px;
    max-width: 520px;
    padding: 13px 16px;
    border-color: #46545a;
    background-color: rgba($ground, 0.92);
  }

  label {
    display: flex;
    align-items: center;
    gap: 10px;
    text-shadow: 0 1px 12px #000;
    cursor: pointer;
  }

  [type="checkbox"] {
    width: 19px;
    height: 19px;
    accent-color: $green;
  }
}

.notice {
  margin: -14px 0 28px;
  text-shadow: 0 1px 12px #000;
}

.hidden {
  margin-top: 36px;
  text-shadow: 0 1px 12px #000;
}
</style>
