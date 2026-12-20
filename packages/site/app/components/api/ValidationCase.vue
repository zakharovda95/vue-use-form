<script setup lang="ts">
import { reactive, shallowRef } from 'vue';
import { useForm } from '@zakharovda95/vue-use-form';
import { z } from 'zod';

import CasePanel from '../props/CasePanel.vue';

import ApiDetails from './ApiDetails.vue';

const props = defineProps<{ member: 'isValidating' | 'validate' }>();
const showPending = props.member === 'isValidating';
const city = z.string().trim().min(1, 'Укажите город');
const schema = z.object({
  city: showPending
    ? city.refine(async value => {
        await new Promise(resolve => globalThis.setTimeout(resolve, 700));
        return value.toLowerCase() !== 'иваново';
      }, 'Доставка в Иваново недоступна')
    : city,
});
const form = reactive(useForm({ city: '' }, { schema, errorSource: 'schema' }));
const result = shallowRef<Awaited<ReturnType<typeof form.validate>>>();

/**
 * Запускает проверку и сохраняет результат для панели примера.
 * @example
 * await check(); // При пустом городе result.value содержит issues.
 */
async function check() {
  result.value = await form.validate();
}

const source = showPending
  ? `import { deliverySchema } from './delivery-schema' // Асинхронная схема приложения.

const { formData, isValidating, validate } = useForm({ city: '' }, { schema: deliverySchema })

\x3ctemplate>
  \x3clabel>Город \x3cinput v-model="formData.city" />\x3c/label>
  \x3cbutton :disabled="isValidating" @click="validate()">Проверить\x3c/button>
  \x3cp v-if="isValidating" role="status">Идёт проверка…\x3c/p>
\x3c/template>`
  : `const schema = z.object({ city: z.string().trim().min(1, 'Укажите город') })
const { formData, validate } = useForm({ city: '' }, { schema })

const invalid = await validate()
invalid.issues?.[0]?.message // «Укажите город».

formData.city = '  Казань  '
const result = await validate()
if (!result.issues) {
  result.value.city // «Казань».
}`;
</script>

<template>
  <CasePanel
    :option="member"
    :signature="showPending ? 'ComputedRef<boolean>' : '() => Promise<StandardSchemaV1.Result<Output>>'"
    :description="
      showPending
        ? 'Показывает, ожидает ли форма результат последней асинхронной проверки. После завершения, ошибки или сброса формы возвращается в false.'
        : 'Проверяет снимок текущих данных. Результат содержит value при успехе или issues при ошибках. Без схемы метод возвращает копию данных в value.'
    "
    :hint="
      showPending
        ? 'Введите «Иваново» и нажмите «Проверить». Во время искусственной задержки isValidating будет true, затем появится ошибка доставки.'
        : 'Проверьте пустое поле и найдите issues. Затем введите «  Казань  » с пробелами и проверьте снова. В value придёт «Казань», а formData сохранит введённые пробелы.'
    "
    :form="form"
    :source="source"
    :validate-result="result ?? null"
  >
    <template #note>
      <ApiDetails :member="member" />
    </template>

    <template v-if="showPending" #state>
      <div>
        <code>isValidating = {{ form.isValidating }}</code>
      </div>
    </template>

    <form class="space-y-4" @submit.prevent="check">
      <UFormField label="Город" :error="form.formErrors[0]?.message">
        <UInput v-model="form.formData.city" :disabled="form.isValidating" class="w-full" />
      </UFormField>

      <UButton type="submit" :loading="form.isValidating">Проверить</UButton>
    </form>
  </CasePanel>
</template>
