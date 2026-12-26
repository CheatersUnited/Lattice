<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{ error: NuxtError }>();
const missing = computed(() => props.error.statusCode === 404);
useHead({ title: () => (missing.value ? "Page not found" : "Something went wrong") });
</script>

<template>
  <main class="page">
    <h1>{{ missing ? "This page does not exist" : "This page could not be loaded" }}</h1>
    <p>{{ missing ? "The address may be wrong, or the cheats were taken offline." : "Try again in a moment." }}</p>
    <button class="primary" @click="clearError({ redirect: '/games' })">Show all games</button>
  </main>
</template>

<style scoped lang="scss">
main {
  display: grid;
  align-content: center;
  justify-items: start;
  gap: 20px;
  min-height: 100vh;
}
</style>
