<script setup lang="ts">
import { computed, reactive, shallowRef, watch } from 'vue';
import { useForm } from '@zakharovda95/vue-use-form';
import { z } from 'zod';

import { useToggle } from '../../composables/useToggle.js';

import CasePanel from './CasePanel.vue';

const rules = [
  { field: 'name', valid: (value: string) => value.length >= 2, message: 'Введите минимум два символа' },
  { field: 'name', valid: (value: string) => value.toLowerCase() !== 'иван', message: 'Это имя уже занято' },
  { field: 'city', valid: (value: string) => value.length > 0, message: 'Укажите город' },
] as const;

const schema = z.object({
  profile: z
    .object({
      name: z.string().trim(),
      city: z.string().trim(),
    })
    .superRefine((profile, context) => {
      for (const { field, valid, message } of rules) {
        if (!valid(profile[field])) context.addIssue({ code: 'custom', path: [field], message });
      }
    }),
});

const initial = {
  profile: { name: 'Анна', city: 'Казань' },
};
const { enabled, form } = useToggle(
  reactive(useForm(initial)),
  reactive(useForm(initial, { schema, errorSource: 'schema' })),
  true,
);

const validateResult = shallowRef<Awaited<ReturnType<typeof form.value.validate>>>();
watch(enabled, () => {
  validateResult.value = undefined;
});

/**
 * Проверяет профиль через Zod или вручную по тем же правилам.
 * @example
 * form.value.formData.profile.name='Иван';
 * await check(); // Появится ошибка занятого имени.
 */
async function check() {
  const current = form.value;
  if (enabled.value) {
    validateResult.value = await current.validate();
    return;
  }
  current.formErrors = rules
    .filter(({ field, valid }) => !valid(current.formData.profile[field].trim()))
    .map(({ field, message }) => ({ path: ['profile', field], message }));
}
const source = computed(
  () => `${
    enabled.value
      ? `const schema = z.object({
  profile: z.object({
    name: z.string().trim().min(2).refine(name => name.toLowerCase() !== 'иван'),
    city: z.string().trim().min(1),
  }),
})
`
      : ''
  }const { formData, formErrors${enabled.value ? ', validate' : ''} } = useForm(
  { profile: { name: 'Анна', city: 'Казань' } },
  {
    ${enabled.value ? "schema,\n    errorSource: 'schema'," : "// schema не задана\n    errorSource: 'manual',"}
    checkSchemaOnUpdate: false,
    clearErrorsOnUpdate: false,
  },
)
${
  enabled.value
    ? ''
    : `
function check() {
  const { name, city } = formData.profile
  const errors = []
  if (name.trim().length < 2) errors.push({ path: ['profile', 'name'], message: 'Слишком короткое имя' })
  if (name.trim().toLowerCase() === 'иван') errors.push({ path: ['profile', 'name'], message: 'Имя занято' })
  if (!city.trim()) errors.push({ path: ['profile', 'city'], message: 'Укажите город' })
  formErrors.value = errors
}
`
}
<template>
  <input v-model="formData.profile.name" />
  <input v-model="formData.profile.city" />
  <button @click="${enabled.value ? 'validate' : 'check'}()">Проверить</button>
  {{ formErrors }}
</template>`,
);
</script>
<template>
  <CasePanel
    option="schema"
    default-value="undefined"
    :description="
      enabled
        ? 'В параметр schema можно передать любую схему валидации, совместимую со Standard Schema. В этом примере используется Zod. По кнопке «Проверить» метод validate() проверяет имя и город.'
        : 'Параметр schema пропущен. По кнопке «Проверить» приложение само проверяет поля и записывает ошибки в formErrors. В каждой ошибке path указывает на поле, а message содержит текст для пользователя.'
    "
    :hint="[
      {
        action: 'Введите «И» в поле «Имя», очистите поле «Город» и нажмите «Проверить».',
        result:
          'Под именем появится «Введите минимум два символа», под городом — «Укажите город». В formErrors будут две ошибки.',
      },
      {
        action: 'Допишите имя до «Иван», оставьте город пустым и снова нажмите «Проверить».',
        result: 'Сообщение под именем изменится на «Это имя уже занято». Ошибка города останется.',
      },
      {
        action: 'Введите имя «Анна» и город «Казань» и нажмите «Проверить».',
        result: 'Оба сообщения исчезнут. В панели «Состояние формы» вы увидите formErrors = [].',
      },
    ]"
    :form="form"
    :source="source"
    :validate-result="enabled ? (validateResult ?? null) : undefined"
  >
    <template #beforeDescription
      ><div class="modes">
        <label><input v-model="enabled" type="radio" :value="true" /> Standard Schema (Zod)</label
        ><label><input v-model="enabled" type="radio" :value="false" /> Пользовательская схема ошибок</label>
      </div></template
    >
    <template v-if="enabled" #note>
      <p class="note">
        При <code>errorSource: 'schema'</code> метод <code>validate()</code> автоматически записывает ошибки схемы в
        <code>formErrors</code>.
      </p>
    </template>
    <form @submit.prevent="check">
      <h3>Профиль</h3>
      <label>Имя<input v-model="form.formData.profile.name" /></label>
      <p id="name-feedback" class="error">{{ form.formErrors.find(issue => issue.path?.[1] === 'name')?.message }}</p>
      <label>Город<input v-model="form.formData.profile.city" /></label>
      <p id="city-feedback" class="error">{{ form.formErrors.find(issue => issue.path?.[1] === 'city')?.message }}</p>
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
    </form></CasePanel
  >
</template>
