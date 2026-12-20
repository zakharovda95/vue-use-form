<script setup lang="ts">
import CopyButton from './CopyButton.vue';

defineProps<{ command: string }>();
</script>

<template>
  <div class="bg-muted flex min-w-0 items-start gap-2 rounded-md px-3 py-2">
    <pre class="min-w-0 flex-1 overflow-x-auto py-1 text-sm leading-6"><code>{{ command }}</code></pre>

    <CopyButton :text="command" class="shrink-0" />
  </div>
</template>
