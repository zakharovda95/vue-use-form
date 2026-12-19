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
      <p class="note">
        <strong>Важно.</strong> Передайте схему валидации в параметр <code>schema</code>. Без неё проверка при вводе не
        запустится даже при <code>checkSchemaOnUpdate: true</code>.
      </p>
    </template>
    <template #settings
      ><label><input v-model="enabled" type="checkbox" /> Валидация при вводе</label></template
    >
    <form @submit.prevent="form.validate()">
      <h3>Имя</h3>
      <label>Минимум два символа<input v-model="form.formData.name" :aria-invalid="!!form.formErrors.length" /></label>
      <p class="error" aria-live="polite">{{ firstErrorMessage(form.formErrors) }}</p>
      <div class="actions">
        <button>Проверить</button
        ><button
          type="button"
          @click="
            form.reset();
            validateResult = undefined;
          "
        >
          Сбросить
        </button>
      </div>
    </form>
  </CasePanel>
</template>
