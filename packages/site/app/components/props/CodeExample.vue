<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';

import { highlighter } from '~/utils/highlighter';

const props = defineProps<{ option: string; source: string }>();

const code = computed(() => {
  const [script, template] = props.source.split('<template>');
  return [
    '<script setup lang="ts">',
    "import { useForm } from '@zakharovda95/vue-use-form';",
    ...(script!.includes('z.object(') ? ["import { z } from 'zod';"] : []),
    '',
    script!.trim(),
    '\x3c/script>',
    '',
    '<template>' + template,
  ].join('\n');
});

const lines = computed(() => highlighter.codeToTokens(code.value, { lang: 'vue', theme: 'github-dark' }).tokens);

const caption = ref('Копировать');
let timer: ReturnType<typeof globalThis.setTimeout>;

onUnmounted(() => globalThis.clearTimeout(timer));

watch(code, () => {
  caption.value = 'Копировать';
});

/**
 * Копирует текущий пример и на две секунды показывает результат.
 * @example
 * await copyCode(); // При доступном буфере кнопка покажет «Скопировано».
 */
async function copyCode() {
  globalThis.clearTimeout(timer);
  try {
    await globalThis.navigator.clipboard.writeText(code.value);
    caption.value = 'Скопировано';
  } catch {
    caption.value = 'Нет доступа';
  }
  timer = globalThis.setTimeout(() => {
    caption.value = 'Копировать';
  }, 2000);
}
</script>

<template>
  <div class="overflow-hidden rounded-xl bg-neutral-900 text-neutral-100 ring ring-neutral-800">
    <header
      class="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-700 bg-neutral-950 px-4 py-2"
    >
      <strong class="flex items-center gap-2 font-mono text-sm font-medium">
        <UIcon name="i-lucide-file-code" class="text-emerald-400" />
        {{ option }}.vue
      </strong>

      <UButton
        icon="i-lucide-copy"
        variant="ghost"
        size="sm"
        class="text-neutral-200 hover:bg-neutral-800"
        aria-live="polite"
        @click="copyCode"
      >
        {{ caption }}
      </UButton>
    </header>

    <div
      tabindex="0"
      role="region"
      class="overflow-x-auto py-5 pr-5 text-sm leading-6"
      :aria-label="'Минимальный пример ' + option"
    >
      <code class="block w-max">
        <span
          v-for="(line, i) in lines"
          :key="i"
          class="block whitespace-pre before:mr-5 before:inline-block before:w-12 before:text-right before:text-neutral-400 before:content-[attr(data-line)] before:select-none"
          :data-line="i + 1"
        >
          <span v-for="token in line" :key="token.offset" :style="{ color: token.color }" v-text="token.content" />
        </span>
      </code>
    </div>
  </div>
</template>
