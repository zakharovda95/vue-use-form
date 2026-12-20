<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue';

const props = defineProps<{ text: string }>();

const caption = ref('Копировать');
let timer: ReturnType<typeof globalThis.setTimeout>;

onUnmounted(() => globalThis.clearTimeout(timer));

watch(
  () => props.text,
  () => {
    globalThis.clearTimeout(timer);
    caption.value = 'Копировать';
  },
);

/**
 * Копирует переданный текст и на две секунды показывает результат.
 * @example
 * await copy(); // При доступном буфере кнопка покажет «Скопировано».
 */
async function copy() {
  globalThis.clearTimeout(timer);
  try {
    await globalThis.navigator.clipboard.writeText(props.text);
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
  <UButton
    type="button"
    icon="i-lucide-copy"
    variant="ghost"
    color="neutral"
    size="sm"
    aria-live="polite"
    @click="copy"
  >
    {{ caption }}
  </UButton>
</template>
