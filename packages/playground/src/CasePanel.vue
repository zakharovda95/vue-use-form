<script setup lang="ts">
import type { StandardSchemaV1 } from '@zakharovda95/vue-use-form';
import { defineAsyncComponent } from 'vue';

const CodeExample = defineAsyncComponent(() => import('./CodeExample.vue'));

defineProps<{
  option: string;
  description: string;
  defaultValue: string;
  hint: string | { action: string; result: string }[];
  form: { formData: object; isDirty: boolean; formErrors: readonly StandardSchemaV1.Issue[] };
  source: string;
  validateResult?: StandardSchemaV1.Result<unknown> | null | undefined;
}>();
</script>

<template>
  <article :id="option">
    <h2>
      <a :href="'#' + option">{{ option }}</a>
      <small
        >По умолчанию <code>{{ defaultValue }}</code></small
      >
    </h2>
    <slot name="beforeDescription" />
    <p>{{ description }}</p>
    <slot name="note" />
    <p v-if="typeof hint === 'string'" class="hint"><strong>Попробуйте.</strong> {{ hint }}</p>
    <div v-else class="hint">
      <strong>Попробуйте</strong>
      <ol>
        <li v-for="step in hint" :key="step.action">
          {{ step.action }}
          <span>{{ step.result }}</span>
        </li>
      </ol>
    </div>
    <slot name="settings" />
    <div class="panels">
      <slot />
      <div class="state">
        <section>
          <h3>Состояние формы</h3>
          <code>isDirty = {{ form.isDirty }}</code>
          <pre>formData = {{ JSON.stringify(form.formData, null, 2) }}</pre>
          <pre>formErrors = {{ JSON.stringify(form.formErrors, null, 2) }}</pre>
          <slot name="state" />
        </section>
        <section v-if="validateResult !== undefined">
          <h3>Результат validate()</h3>
          <template v-if="validateResult">
            <code>const validateResult = await validate()</code>
            <pre>{{ JSON.stringify(validateResult, null, 2) }}</pre>
          </template>
          <p v-else>Проверка ещё не запускалась</p>
        </section>
      </div>
    </div>
    <CodeExample :option="option" :source="source" />
  </article>
</template>

<style scoped>
.state {
  display: grid;
  gap: 14px;
  min-width: 0;
  align-content: start;
}
.state section > :last-child {
  margin-bottom: 0;
}
h2 {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  overflow-wrap: anywhere;
}
small {
  background: #dcece9;
  color: #145c53;
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 14px;
}
p {
  line-height: 1.55;
}
.hint {
  border-left: 3px solid #067567;
  padding-left: 14px;
  color: #405864;
}
.hint ol {
  margin: 8px 0 16px;
  padding-left: 24px;
  line-height: 1.5;
}
.hint li {
  color: #182c36;
}
.hint li + li {
  margin-top: 10px;
}
.hint li::marker {
  font-weight: 700;
  color: #067567;
}
.hint span {
  display: block;
  color: #405864;
}
article > :deep(.note) {
  margin-block: 16px;
  padding: 12px 16px;
  border-radius: 10px;
  background: #dcece9;
  color: #145c53;
  line-height: 1.55;
}
</style>
