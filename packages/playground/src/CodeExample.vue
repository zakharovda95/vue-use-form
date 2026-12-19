<script lang="ts">
import { createHighlighterCoreSync } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import vue from 'shiki/langs/vue.mjs';
import theme from 'shiki/themes/github-dark.mjs';

const highlighter = createHighlighterCoreSync({
  langs: [vue],
  themes: [theme],
  engine: createJavaScriptRegexEngine(),
});
</script>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';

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
  <div class="editor">
    <header>
      <strong
        ><svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true">
          <path fill="#41b883" d="M0 0h4l5 9 5-9h4L9 16z" />
          <path fill="#98b8d5" d="M4 0h3l2 3.5L11 0h3L9 9z" /></svg
        >{{ option }}.vue</strong
      >
      <button type="button" aria-live="polite" @click="copyCode">
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.4"
          aria-hidden="true"
        >
          <rect x="5" y="5" width="9" height="9" rx="2" />
          <path d="M10 3V2H2v8h1" /></svg
        >{{ caption }}
      </button>
    </header>
    <pre
      tabindex="0"
      :aria-label="'Минимальный пример ' + option"
    ><code><span v-for="(line, i) in lines" :key="i" class="line"><span v-for="token in line" :key="token.offset" :style="{color: token.color}">{{ token.content }}</span>{{ i < lines.length - 1 ? '\n' : '' }}</span></code></pre>
  </div>
</template>

<style scoped>
.editor {
  margin-top: 14px;
  border-radius: 18px;
  overflow: hidden;
  color: #e1e4e8;
  background: #24292e;
}
header,
strong,
button {
  display: flex;
  align-items: center;
  gap: 9px;
}
header {
  justify-content: space-between;
  flex-wrap: wrap;
  padding: 10px 18px;
  background: #1c2126;
  border-bottom: 1px solid #39424a;
}
strong {
  font:
    500 14px ui-monospace,
    Consolas,
    monospace;
  overflow-wrap: anywhere;
}
button {
  background: transparent;
  color: #c6d2dd;
  font-size: 13px;
  padding: 7px 10px;
}
button:hover {
  background: #343e47;
  color: white;
}
pre {
  overflow: auto;
  margin: 0;
  padding: 18px 22px 22px 0;
  white-space: pre;
  counter-reset: line;
  tab-size: 2;
  scrollbar-color: #51616e transparent;
}
code {
  font:
    14px/1.7 ui-monospace,
    Consolas,
    monospace;
}
.line::before {
  counter-increment: line;
  content: counter(line);
  display: inline-block;
  width: 3ch;
  text-align: right;
  color: #8998a6;
  padding: 0 20px 0 12px;
  user-select: none;
}
</style>
