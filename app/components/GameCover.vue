<script setup lang="ts">
import type { GameSummary } from "#shared/types/catalog";

defineProps<{ game: GameSummary }>();
const missing = ref(false);
const picture = ref<HTMLImageElement | null>(null);

onMounted(() => {
  missing.value = picture.value?.complete === true && picture.value.naturalWidth === 0;
});
</script>

<template>
  <NuxtLink class="game" :to="`/games/${game.slug}`">
    <span class="cover">
      <span class="name" aria-hidden="true">{{ game.name }}</span>
      <img v-if="game.artwork && !missing" ref="picture" :src="`${game.artwork}/cover`" alt="" loading="lazy" @error="missing = true" />
    </span>
    <span class="title">{{ game.name }}<VerifiedMark v-if="game.verified" /></span>
    <span class="details">{{ countCheats(game.cheatCount) }} by {{ game.creators.join(", ") }}</span>
  </NuxtLink>
</template>

<style scoped lang="scss">
@use "~/assets/styles/tokens" as *;

.game {
  display: block;
  text-decoration: none;

  &:hover {
    color: inherit;

    .cover {
      background: $neon;
    }

    img {
      filter: none;
    }
  }
}

.cover {
  @include chamfer(16px);

  position: relative;
  display: block;
  aspect-ratio: 2 / 3;
  background: $line;
}

.name,
img {
  @include chamfer(15px);

  position: absolute;
  inset: 2px;
  width: calc(100% - 4px);
  height: calc(100% - 4px);
}

.name {
  @include carbon-weave;

  display: grid;
  place-items: center;
  padding: 18px;
  font-size: 21px;
  font-stretch: 118%;
  font-weight: 780;
  line-height: 1.15;
  overflow-wrap: anywhere;
  text-align: center;
}

img {
  object-fit: cover;
  filter: saturate(0.75) brightness(0.9);
  transition: filter 300ms;
}

.title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  font-weight: 700;
  line-height: 1.3;
}

.details {
  color: $muted;
  font-size: 15px;
}
</style>
