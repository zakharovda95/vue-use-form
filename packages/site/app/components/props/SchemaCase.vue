<script setup lang="ts">
import { computed, reactive, ref, shallowRef, watch } from 'vue';
import { useForm } from '@zakharovda95/vue-use-form';
import { z } from 'zod';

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
    .superRefine(async (profile, context) => {
      // Имитируем задержку сервера, чтобы состояние проверки было видно в примере.
      await new Promise(resolve => globalThis.setTimeout(resolve, 700));
      for (const { field, valid, message } of rules) {
        if (!valid(profile[field])) context.addIssue({ code: 'custom', path: [field], message });
      }
    }),
});

const initial = {
  profile: { name: 'Анна', city: 'Казань' },
};

const enabled = ref(false);
const manualForm = reactive(useForm(initial));
const schemaForm = reactive(useForm(initial, { schema, errorSource: 'schema' }));
const form = computed(() => (enabled.value ? schemaForm : manualForm));

const validateResult = shallowRef<Awaited<ReturnType<typeof form.value.validate>>>();
let revision = 0;

/**
 * Восстанавливает исходный профиль и очищает результат проверки в текущем режиме.
 * @example
 * reset(); // Имя снова «Анна», город «Казань», ошибок нет.
 */
function reset() {
  revision++;
  form.value.reset();
  validateResult.value = undefined;
}

watch(enabled, reset, { flush: 'sync' });

/**
 * Проверяет профиль через Zod или вручную по тем же правилам.
 * @example
 * form.value.formData.profile.name='Иван';
 * await check(); // Появится ошибка занятого имени.
 */
async function check() {
  const current = form.value;
  if (enabled.value) {
    const version = revision;
    const result = await current.validate();
    if (version === revision) validateResult.value = result;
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
    name: z.string().trim().min(2).refine(async name => {
      await new Promise(resolve => setTimeout(resolve, 700))
      return name.toLowerCase() !== 'иван'
    }, 'Это имя уже занято'),
    city: z.string().trim().min(1),
  }),
})
`
      : ''
  }const { formData, formErrors${enabled.value ? ', isValidating, validate' : ''} } = useForm(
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
  <button${enabled.value ? ' :disabled="isValidating"' : ''} @click="${enabled.value ? 'validate' : 'check'}()">Проверить</button>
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
        ? 'В параметр schema можно передать любую схему валидации, совместимую со Standard Schema. В этом примере Zod проверяет имя и город с искусственной задержкой. Пока validate() ждёт результат, isValidating равен true.'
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
    <template #beforeDescription>
      <URadioGroup
        aria-label="schema"
        orientation="horizontal"
        class="[&_fieldset]:flex-wrap"
        :model-value="String(enabled)"
        :items="[
          { value: 'false', label: 'Пользовательская схема ошибок' },
          { value: 'true', label: 'Standard Schema (Zod)' },
        ]"
        @update:model-value="enabled = $event === 'true'"
      />
    </template>

    <template v-if="enabled" #note>
      <UAlert variant="soft" icon="i-lucide-info">
        <template #description>
          При <code>errorSource: 'schema'</code> метод <code>validate()</code> автоматически записывает ошибки схемы в
          <code>formErrors</code>.
        </template>
      </UAlert>
    </template>

    <template v-if="enabled" #state>
      <div>
        <code>isValidating = {{ form.isValidating }}</code>
      </div>
    </template>

    <form class="space-y-5" @submit.prevent="check">
      <h3 class="text-highlighted text-lg font-semibold">Профиль</h3>

      <UFormField label="Имя" :error="form.formErrors.find(issue => issue.path?.[1] === 'name')?.message">
        <UInput v-model="form.formData.profile.name" class="w-full" />
      </UFormField>

      <UFormField label="Город" :error="form.formErrors.find(issue => issue.path?.[1] === 'city')?.message">
        <UInput v-model="form.formData.profile.city" class="w-full" />
      </UFormField>

      <div class="flex flex-wrap gap-2">
        <UButton type="submit" :loading="form.isValidating">Проверить</UButton>

        <UButton color="neutral" variant="soft" type="button" @click="reset">Сбросить</UButton>
      </div>
    </form>
  </CasePanel>
</template>
