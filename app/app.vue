<script setup lang="ts">
const { enabled, restore, toggle } = useSmoke();
const { siteUrl } = useRuntimeConfig().public;
const route = useRoute();

onMounted(restore);
useHead({
  titleTemplate: (title) => (title ? `${title} - Hexolium` : "Hexolium - free game trainer and cheats for singleplayer games"),
  link: [{ rel: "canonical", href: () => `${siteUrl}${route.path}` }],
});
useSeoMeta({
  description: "Hexolium is a free and open source game trainer for singleplayer games on Windows and Linux. No account and no premium version.",
  ogSiteName: "Hexolium",
  ogImage: `${siteUrl}/preview.png`,
  ogType: "website",
  ogUrl: () => `${siteUrl}${route.path}`,
  twitterCard: "summary_large_image",
});
</script>

<template>
  <div class="site">
    <NuxtLoadingIndicator color="#0df58a" />
    <SmokeLayer v-if="enabled" />
    <header>
      <nav class="page" aria-label="Main">
        <NuxtLink class="brand" to="/"><img src="/icon.png" alt="" width="38" height="38" />Hexolium</NuxtLink>
        <NuxtLink to="/games">Games</NuxtLink>
        <a href="https://github.com/CheatersUnited">GitHub</a>
        <NuxtLink class="primary" to="/#download">Download</NuxtLink>
      </nav>
    </header>
    <main><NuxtPage /></main>
    <footer>
      <div class="page">
        <strong>Power to the players. Credit to the creators.</strong>
        <p>Hexolium is free software by CheatersUnited. It is not connected to the makers of the games shown here.</p>
        <button @click="toggle">{{ enabled ? "Turn off the smoke" : "Turn on the smoke" }}</button>
        <NuxtLink to="/review">For moderators</NuxtLink>
      </div>
    </footer>
  </div>
</template>

<style scoped lang="scss">
@use "~/assets/styles/tokens" as *;

.site {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  isolation: isolate;

  &::before {
    @include carbon-weave;

    position: fixed;
    z-index: -2;
    inset: 0;
    background-color: $ground;
    content: "";
  }
}

header {
  position: sticky;
  z-index: 2;
  top: 0;
  border-bottom: 1px solid;
  border-image: $neon 1;
  background: rgba($ground, 0.93);
}

nav {
  display: flex;
  align-items: center;
  gap: clamp(14px, 3vw, 32px);
  min-height: 68px;

  a:not(.primary) {
    font-weight: 650;
    text-decoration: none;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-right: auto;
    font-size: 21px;
    font-stretch: 122%;
    font-weight: 780;
  }
}

main {
  flex: 1;
  padding-bottom: 110px;
}

footer {
  border-top: 1px solid $line;
  background: rgba($ground, 0.93);
  color: $muted;
  font-size: 15px;

  .page {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 28px;
    padding-block: 26px;
  }

  strong {
    flex: 1 0 100%;
    width: fit-content;
    background: $neon;
    background-clip: text;
    color: transparent;
    font-size: 19px;
    font-stretch: 118%;
  }

  p {
    flex: 1 1 380px;
  }

  button {
    text-decoration: underline $green;
    text-underline-offset: 4px;

    &:hover {
      color: $green;
    }
  }
}

@media (max-width: $narrow) {
  nav {
    font-size: 15px;

    .brand {
      gap: 8px;
      font-size: 17px;
    }

    .primary {
      padding: 8px 14px;
    }
  }
}

@media (max-width: 460px) {
  nav a[href^="https"] {
    display: none;
  }
}
</style>
