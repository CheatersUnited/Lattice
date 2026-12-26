<script setup lang="ts">
import type { PendingVersion } from "#shared/types/catalog";

const props = defineProps<{ version: PendingVersion }>();
const emit = defineEmits<{ finished: [message: string] }>();

const rejecting = ref(false);
const reason = ref("");
const busy = ref(false);
const problem = ref("");
const changes = { new: "New", changed: "Changed", same: "Unchanged" };

async function decide(decision: "approve" | "reject") {
  busy.value = true;
  problem.value = "";
  try {
    await $fetch(`/api/review/${props.version.id}/${decision}`, { method: "POST", body: { reason: reason.value } });
    emit("finished", `${decision === "approve" ? "Verified" : "Rejected"}: ${props.version.game} by ${props.version.creator}`);
  } catch (error) {
    problem.value = problemOf(error);
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <article class="panel">
    <h2>{{ version.game }}</h2>
    <p class="muted">
      Version {{ version.number }} by {{ version.creator }}, sent on {{ formatDate(version.createdAt) }}. {{ version.executable }}, tested with
      {{ version.builds.join(", ") }}.
    </p>
    <p v-if="version.notes" class="notes">{{ version.notes }}</p>
    <ul>
      <li v-for="(cheat, index) in version.cheats" :key="index">
        <h3>{{ cheat.name }} <span class="change" :class="cheat.change">{{ changes[cheat.change] }}</span></h3>
        <p class="muted">{{ cheat.category }}<template v-if="cheat.description">: {{ cheat.description }}</template></p>
        <p v-if="cheat.ownCode" class="warning">Writes its own code into the game. Check the new bytes.</p>
        <p v-if="cheat.fixed" class="muted">Only works with one version of the game.</p>
        <p v-if="cheat.effects.length > 1">Changes {{ cheat.effects.length }} places.</p>
        <details v-for="(effect, position) in cheat.effects" :key="position" :open="position > 0">
          <summary>{{ effect.name }}: {{ effect.behavior }}</summary>
          <dl>
            <dt>{{ effect.fixed ? "Fixed place" : "Signature" }}</dt>
            <dd>{{ effect.place }}</dd>
            <template v-if="effect.replacement">
              <dt>Before</dt>
              <dd>{{ effect.original }}</dd>
              <dt>After</dt>
              <dd>{{ effect.replacement }}</dd>
            </template>
          </dl>
        </details>
      </li>
    </ul>
    <p v-if="version.removed.length > 0" class="removed">Removed since the verified version: {{ version.removed.join(", ") }}</p>
    <form v-if="rejecting" @submit.prevent="decide('reject')">
      <label :for="`reason-${version.id}`">What does {{ version.creator }} need to change?</label>
      <textarea :id="`reason-${version.id}`" v-model="reason" class="field" rows="3" maxlength="500" required />
      <div class="actions">
        <button class="primary" :disabled="busy || !reason.trim()">Reject</button>
        <button type="button" class="quiet" :disabled="busy" @click="rejecting = false">Cancel</button>
      </div>
    </form>
    <div v-else class="actions">
      <button class="primary" :disabled="busy" @click="decide('approve')">Verify</button>
      <button class="quiet" :disabled="busy" @click="rejecting = true">Reject</button>
    </div>
    <p v-if="problem" class="warning" role="alert">{{ problem }}</p>
  </article>
</template>

<style scoped lang="scss">
@use "~/assets/styles/tokens" as *;

.panel {
  padding: clamp(22px, 4vw, 38px);
}

h2 {
  margin-bottom: 8px;
  font-size: 27px;
}

.notes {
  margin-top: 14px;
  white-space: pre-line;
}

ul {
  margin: 22px 0;
}

li {
  padding: 16px 0;
  border-top: 1px solid $line;
}

.change {
  margin-left: 8px;
  color: $muted;
  font-size: 15px;
  font-stretch: 100%;
  font-weight: 600;

  &.new {
    color: $green;
  }

  &.changed {
    color: $cyan;
  }
}

summary {
  width: fit-content;
  margin-top: 6px;
  cursor: pointer;
}

dl {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 4px 18px;
  margin-top: 8px;
  font-size: 15px;
}

dt {
  color: $muted;
}

dd {
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}

.removed {
  margin-bottom: 20px;
}

.actions {
  display: flex;
  gap: 12px;
}

form .field {
  margin: 8px 0 14px;
}
</style>
