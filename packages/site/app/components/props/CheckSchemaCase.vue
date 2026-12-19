<script setup lang="ts">
import { computed, reactive, shallowRef, watch } from 'vue';
import type { StandardSchemaV1 } from '@standard-schema/spec';
import { useForm } from '@zakharovda95/vue-use-form';
import { z } from 'zod';

import { firstErrorMessage } from '~/utils/firstErrorMessage';

import { useToggle } from '../../composables/useToggle.js';

import CasePanel from './CasePanel.vue';

const nameSchema = z.object({ name: z.string().trim().min(2, 'Введите минимум два символа') });

const validateResult = shallowRef<StandardSchemaV1.Result<{ name: string }>>();
const schema: StandardSchemaV1<unknown, { name: string }> = {
  '~standard': {
    ...nameSchema['~standard'],
    validate: async value => {
      const result = await nameSchema['~standard'].validate(value);
      validateResult.value = result;
      return result;
    },
  },
};

const initial = { name: 'Анна' };

const { enabled, form } = useToggle(
  reactive(useForm(initial, { schema, errorSource: 'schema' })),
  reactive(useForm(initial, { schema, errorSource: 'schema', checkSchemaOnUpdate: true })),
  true,
);

watch(enabled, () => {
  validateResult.value = undefined;
});

const source = computed(
  () => `const schema = z.object({ name: z.string().trim().min(2) })
const { formData, formErrors, validate } = useForm(
  { name: 'Анна' },
  {
    schema,
    errorSource: 'schema',
    checkSchemaOnUpdate: ${enabled.value},
    clearErrorsOnUpdate: false,
  },
)

<template>
  <input v-model="formData.name" />
  <button @click="validate()">Проверить</button>
  {{ formErrors }}
</template>`,
);
</script>

<template>
  <CasePanel
    option="checkSchemaOnUpdate"
    default-value="false"
    description="Запускает проверку по схеме после каждого изменения данных. Если опция выключена, проверка выполняется только при вызове validate()."
    hint="Оставьте в имени одну букву. Выключите проверку при вводе, исправьте имя и нажмите «Проверить»."
    :form="form"
    :source="source"
    :validate-result="validateResult ?? null"
  >
    <template #note>
      <UAlert variant="soft" icon="i-lucide-info">
        <template #description>
          <div class="space-y-2 leading-6 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5">
            <strong>Важно.</strong> Передайте схему валидации в параметр <code>schema</code>. Без неё проверка при вводе
            не запустится даже при <code>checkSchemaOnUpdate: true</code>.
          </div>
        </template>
      </UAlert>
    </template>

    <template #settings>
      <UCheckbox v-model="enabled" label="Валидация при вводе" />
    </template>

    <form class="space-y-5" @submit.prevent="form.validate()">
      <h3 class="text-highlighted text-lg font-semibold">Имя</h3>

      <UFormField label="Минимум два символа" :error="firstErrorMessage(form.formErrors)">
        <UInput v-model="form.formData.name" class="w-full" />
      </UFormField>

      <div class="flex flex-wrap gap-2">
        <UButton type="submit">Проверить</UButton>

        <UButton
          color="neutral"
          variant="soft"
          type="button"
          @click="
            form.reset();
            validateResult = undefined;
          "
        >
          Сбросить
        </UButton>
      </div>
    </form>
  </CasePanel>
</template>
