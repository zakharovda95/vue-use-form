<script setup lang="ts">
import { defineAsyncComponent } from 'vue';
import type { StandardSchemaV1 } from '@standard-schema/spec';

const CodeExample = defineAsyncComponent(() => import('./CodeExample.vue'));

defineProps<{
  option: string;
  description: string;
  defaultValue?: string;
  signature?: string;
  hint: string | { action: string; result: string }[];
  form: { formData: object; isDirty: boolean; isValidating: boolean; formErrors: readonly StandardSchemaV1.Issue[] };
  source: string;
  validateResult?: StandardSchemaV1.Result<unknown> | null | undefined;
}>();
</script>

<template>
  <article :id="option" class="border-default mt-10 scroll-mt-24 space-y-5 border-t pt-8 wrap-anywhere">
    <h2 class="flex flex-wrap items-center gap-3 text-2xl font-semibold tracking-tight">
      <code>{{ option }}</code>

      <UBadge v-if="defaultValue !== undefined" variant="subtle">
        По умолчанию <code>{{ defaultValue }}</code>
      </UBadge>

      <UBadge v-if="signature" variant="subtle">
        <code>{{ signature }}</code>
      </UBadge>
    </h2>

    <slot name="beforeDescription" />

    <p class="leading-7">{{ description }}</p>

    <slot name="note" />

    <div class="border-primary space-y-2 border-l-2 pl-4">
      <p v-if="typeof hint === 'string'"><strong>Попробуйте.</strong> {{ hint }}</p>

      <template v-else>
        <strong>Попробуйте</strong>
        <ol class="marker:text-primary list-decimal space-y-3 pl-5 marker:font-semibold">
          <li v-for="step in hint" :key="step.action">
            {{ step.action }}
            <span class="text-muted block">{{ step.result }}</span>
          </li>
        </ol>
      </template>
    </div>

    <slot name="settings" />

    <div class="panels:grid-cols-2 grid items-start gap-4">
      <UCard class="min-w-0">
        <slot />
      </UCard>

      <div class="grid min-w-0 gap-4">
        <section
          class="min-w-0 space-y-3 rounded-xl bg-neutral-900 p-5 text-sm text-neutral-100 ring ring-neutral-800 [&_pre]:whitespace-pre-wrap"
        >
          <h3 class="text-lg font-semibold">Состояние формы</h3>

          <code>isDirty = {{ form.isDirty }}</code>
          <pre><code>formData</code> = {{ JSON.stringify(form.formData, null, 2) }}</pre>
          <pre><code>formErrors</code> = {{ JSON.stringify(form.formErrors, null, 2) }}</pre>
          <slot name="state" />
        </section>

        <section
          v-if="validateResult !== undefined"
          class="min-w-0 space-y-3 rounded-xl bg-neutral-900 p-5 text-sm text-neutral-100 ring ring-neutral-800"
        >
          <h3 class="text-lg font-semibold">Результат <code>validate()</code></h3>

          <p v-if="form.isValidating" role="status">Идёт проверка…</p>

          <template v-else-if="validateResult">
            <code>const validateResult = await validate()</code>
            <pre class="whitespace-pre-wrap">{{ JSON.stringify(validateResult, null, 2) }}</pre>
          </template>

          <p v-else>Проверка ещё не запускалась</p>
        </section>
      </div>
    </div>

    <CodeExample :option="option" :source="source" />
  </article>
</template>
