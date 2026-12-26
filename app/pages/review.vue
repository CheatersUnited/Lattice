<script setup lang="ts">
import type { Account, PendingVersion } from "#shared/types/catalog";

const route = useRoute();
const account = ref<Account | null>(null);
const providers = ref<{ id: string; name: string }[]>([]);
const versions = ref<PendingVersion[]>([]);
const loading = ref(true);
const problem = ref("");
const finished = ref("");
const loginProblems: Record<string, string> = {
  access_denied: "You cancelled the sign-in.",
  banned: "This account is blocked.",
  login_failed: "The sign-in did not work. Try again.",
};

async function load() {
  loading.value = true;
  problem.value = "";
  try {
    account.value = (await $fetch<Account | null>("/api/session")) ?? null;
    if (account.value?.moderator) {
      versions.value = await $fetch<PendingVersion[]>("/api/review");
    } else if (!account.value) {
      providers.value = await $fetch("/api/session/providers");
      problem.value = loginProblems[String(route.query.problem ?? "")] ?? "";
    }
  } catch (error) {
    problem.value = problemOf(error);
  } finally {
    loading.value = false;
  }
}

function finish(id: string, message: string) {
  versions.value = versions.value.filter((version) => version.id !== id);
  finished.value = message;
}

async function signOut() {
  try {
    await $fetch("/api/session", { method: "DELETE" });
    versions.value = [];
    finished.value = "";
    await load();
  } catch (error) {
    problem.value = problemOf(error);
  }
}

onMounted(load);
useSeoMeta({ title: "Review", robots: "noindex" });
</script>

<template>
  <div class="page review">
    <div class="heading">
      <h1>Review</h1>
      <p v-if="account">Signed in as {{ account.name }} <button class="quiet" @click="signOut">Sign out</button></p>
    </div>
    <p v-if="problem" class="warning message" role="alert">{{ problem }}</p>
    <p v-if="finished" class="message" role="status">{{ finished }}</p>
    <p v-if="loading" role="status">Loading</p>
    <template v-else-if="account?.moderator">
      <PendingReview v-for="version in versions" :key="version.id" :version="version" @finished="(message) => finish(version.id, message)" />
      <div v-if="versions.length === 0 && !problem" class="panel"><p>Everything is reviewed. New cheats show up here once someone publishes them.</p></div>
    </template>
    <div v-else-if="account" class="panel"><p>Only moderators can review cheats. You publish and manage your own cheats in Hexolium.</p></div>
    <div v-else class="panel">
      <p>Sign in to verify cheats. This page is only for moderators.</p>
      <div v-if="providers.length > 0" class="providers">
        <a v-for="provider in providers" :key="provider.id" class="primary" :href="`/api/session/start?provider=${provider.id}`">Sign in with {{ provider.name }}</a>
      </div>
      <button v-else class="quiet retry" @click="load">Try again</button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.review {
  display: grid;
  gap: 24px;
  padding-top: clamp(36px, 6vw, 64px);
}

.heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;

  .quiet {
    margin-left: 12px;
  }
}

.message {
  font-weight: 650;
  text-shadow: 0 1px 12px #000;
}

.providers {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 20px;
}

.retry {
  margin-top: 16px;
}
</style>
