<script setup lang="ts">
const shownGames = 6;
const { siteUrl } = useRuntimeConfig().public;
const { data: catalog } = await useFetch("/api/games");
const games = computed(() => (catalog.value?.games ?? []).filter((game) => game.verified).slice(0, shownGames));

useSeoMeta({ ogTitle: "Hexolium - free game trainer and cheats for singleplayer games" });
useStructuredData(() => ({
  "@graph": [
    { "@type": "WebSite", name: "Hexolium", url: `${siteUrl}/` },
    {
      "@type": "Organization",
      name: "CheatersUnited",
      url: `${siteUrl}/`,
      logo: `${siteUrl}/icon.png`,
      sameAs: ["https://github.com/CheatersUnited"],
    },
    {
      "@type": "SoftwareApplication",
      name: "Hexolium",
      url: `${siteUrl}/`,
      image: `${siteUrl}/preview.png`,
      description: "Free and open source game trainer for singleplayer games.",
      applicationCategory: "GameApplication",
      operatingSystem: "Windows, Linux",
      license: "https://www.gnu.org/licenses/gpl-3.0.html",
      offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" },
      downloadUrl: downloadAddress,
    },
  ],
}));
</script>

<template>
  <div>
    <section class="page hero">
      <h1>Free cheats for your singleplayer games</h1>
      <p class="lead">Start Hexolium, start your game, switch on what you want. It is open source and runs on Windows and Linux.</p>
      <HealthDemo class="demo" />
    </section>

    <section v-if="games.length > 0" class="page part">
      <div class="heading">
        <h2>Games with verified cheats</h2>
        <NuxtLink to="/games">Show all games</NuxtLink>
      </div>
      <GameGrid :games="games" />
    </section>

    <section class="page part">
      <div class="panel facts">
        <h2>Nothing to pay, nothing to sign up for</h2>
        <dl>
          <div>
            <dt>All cheats are free</dt>
            <dd>There is no premium version. If you like someone's cheats, you can support them directly on Patreon, PayPal and similar pages.</dd>
          </div>
          <div>
            <dt>Your data stays with you</dt>
            <dd>You play without an account. Favorites, values and hotkeys are only stored on your computer.</dd>
          </div>
          <div>
            <dt>Only singleplayer</dt>
            <dd>Hexolium does not support multiplayer games and refuses to run when it detects an anti-cheat.</dd>
          </div>
          <div>
            <dt>At home on Linux</dt>
            <dd>Windows games in Proton use the same cheats as on Windows. Native Linux games from Steam are supported too.</dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="page part create">
      <div>
        <h2>Make cheats without writing code</h2>
        <p>The editor is part of Hexolium. You only need an account when you publish.</p>
      </div>
      <ol>
        <li>Enter the number your game shows, such as your money or ammunition.</li>
        <li>Change it in the game and search again until only a few places are left.</li>
        <li>Hexolium finds a way to that place that still works after a restart.</li>
        <li>Publish the cheat under your name and add your donation links.</li>
      </ol>
    </section>

    <section id="download" class="page part">
      <div class="panel download">
        <h2>Get Hexolium</h2>
        <p>For Windows there is a setup and a version without installation, for Linux there are packages for Ubuntu, Debian, Fedora and Arch Linux and an archive for other systems.</p>
        <a class="primary" :href="downloadAddress">Download from GitHub</a>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
@use "~/assets/styles/tokens" as *;

.hero {
  padding-top: clamp(44px, 8vw, 92px);

  h1 {
    max-width: 17ch;
    font-size: clamp(38px, 7.6vw, 88px);
    line-height: 0.98;
    text-shadow: 0 2px 40px #000;
  }

  .lead {
    max-width: 52ch;
    margin-top: 24px;
    font-size: clamp(17px, 2vw, 21px);
    text-shadow: 0 1px 14px #000, 0 0 4px #000;
  }

  .demo {
    margin-top: clamp(36px, 6vw, 64px);
  }
}

.part {
  margin-top: clamp(72px, 11vw, 130px);
}

.heading {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 24px;
  margin-bottom: 26px;
  text-shadow: 0 1px 14px #000;
}

.facts,
.download {
  padding: clamp(26px, 5vw, 56px);
}

dl {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(380px, 100%), 1fr));
  gap: 32px 56px;
  margin-top: 36px;
}

dt {
  font-size: 19px;
  font-stretch: 108%;
  font-weight: 720;
}

dd {
  max-width: 54ch;
  margin-top: 6px;
  color: $muted;
}

.create {
  display: grid;
  grid-template-columns: 5fr 6fr;
  gap: 32px 64px;
  text-shadow: 0 1px 14px #000, 0 0 4px #000;

  p {
    max-width: 40ch;
    margin-top: 16px;
  }

  ol {
    counter-reset: step;
  }

  li {
    display: flex;
    align-items: center;
    gap: 20px;
    min-height: 74px;
    counter-increment: step;

    &::before {
      display: grid;
      flex: none;
      place-items: center;
      width: 52px;
      height: 45px;
      clip-path: $hexagon;
      background: $neon;
      color: #02110b;
      font-size: 20px;
      font-stretch: 118%;
      font-weight: 820;
      text-shadow: none;
      content: counter(step);
    }
  }
}

.download p {
  max-width: 60ch;
  margin: 18px 0 24px;
}

@media (max-width: $narrow) {
  .create {
    grid-template-columns: 1fr;
  }
}
</style>
