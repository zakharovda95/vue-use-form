<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useForm } from '@zakharovda95/vue-use-form';
import { z } from 'zod';

import { firstErrorMessage } from '~/utils/firstErrorMessage';

import CasePanel from './CasePanel.vue';

const schema = z.object({ city: z.string().trim().min(1, 'Укажите город') });
const initial = { city: '' };
const manual = reactive(useForm(initial, { schema, errorSource: 'manual' }));
const automatic = reactive(useForm(initial, { schema, errorSource: 'schema' }));
const fromSchema = ref(false);
const form = computed(() => (fromSchema.value ? automatic : manual));
const validateResult = ref<Awaited<ReturnType<typeof manual.validate>>>();
watch(form, (next, previous) => {
  next.set(previous.formData);
  validateResult.value = undefined;
});
/**
 * Показывает, заменяет ли результат проверки ранее заданную ошибку.
 * @example
 * await check(); // При errorSource: 'schema' пустой город даст «Укажите город».
 */
async function check() {
  const current = form.value;
  current.formErrors = [{ path: ['city'], message: 'Доставка недоступна' }];
  validateResult.value = await current.validate();
}
const source = computed(
  () => `import { ref } from 'vue'

const schema = z.object({ city: z.string().trim().min(1, 'Укажите город') })
const { formData, formErrors, validate } = useForm(
  { city: '' },
  {
    schema,
    errorSource: '${fromSchema.value ? 'schema' : 'manual'}',
    checkSchemaOnUpdate: false,
    clearErrorsOnUpdate: false,
  },
)
const validateResult = ref<Awaited<ReturnType<typeof validate>>>()

async function check() {
  formErrors.value = [{ path: ['city'], message: 'Доставка недоступна' }]
  validateResult.value = await validate()
}

<template>
  <input v-model="formData.city" />
  <button @click="check()">Проверить</button>
  <pre v-if="validateResult">validateResult = {{ JSON.stringify(validateResult, null, 2) }}</pre>
  <p v-else>Проверка ещё не запускалась</p>
</template>`,
);
</script>
<template>
  <CasePanel
    option="errorSource"
    default-value="'manual'"
    :description="
      fromSchema
        ? 'Метод validate() автоматически записывает ошибки схемы в formErrors. Если проверка прошла успешно, список очищается.'
        : 'Вы вручную записываете ошибки в formErrors. Метод validate() возвращает результат проверки, но не меняет этот список.'
    "
    :hint="[
      {
        action: 'Оставьте поле «Город» пустым и нажмите «Проверить».',
        result: fromSchema
          ? 'В formErrors ошибка схемы «Укажите город» заменит сообщение приложения «Доставка недоступна».'
          : 'В issues появится ошибка «Укажите город», а в formErrors останется сообщение приложения «Доставка недоступна».',
      },
      {
        action: 'Введите «Казань» и снова нажмите «Проверить».',
        result: fromSchema
          ? 'Проверка пройдёт успешно. Сообщение под полем исчезнет, а formErrors станет пустым.'
          : 'Проверка пройдёт успешно, но под полем останется «Доставка недоступна».',
      },
    ]"
    :form="form"
    :source="source"
    :validate-result="validateResult ?? null"
  >
    <template #beforeDescription>
      <div class="modes">
        <label><input v-model="fromSchema" type="radio" :value="false" /> manual — ошибки приложения</label>
        <label><input v-model="fromSchema" type="radio" :value="true" /> schema — ошибки схемы</label>
      </div>
    </template>
    <template #note
      ><p>
        Перед каждой проверкой приложение записывает в <code>formErrors</code> ошибку «Доставка недоступна».
      </p></template
    >
    <form @submit.prevent="check">
      <h3>Доставка</h3>
      <label>Город<input v-model="form.formData.city" /></label>
      <p class="error">{{ firstErrorMessage(form.formErrors) }}</p>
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
