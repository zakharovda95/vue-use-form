<script setup lang="ts">
import { reactive, shallowRef } from 'vue';
import { useForm } from '@zakharovda95/vue-use-form';
import { z } from 'zod';

import CasePanel from '../../components/props/CasePanel.vue';

definePageMeta({ layout: 'docs' });
useHead({ title: 'Рабочий пример' });

const schema = z.object({
  name: z.string().trim().min(1, 'Введите имя'),
  email: z.string().trim().pipe(z.email('Введите корректный email')),
});
const form = reactive(useForm({ name: '', email: '' }, { schema, errorSource: 'schema', clearErrorsOnUpdate: true }));
const saved = shallowRef<z.output<typeof schema>>();

/**
 * Проверяет профиль и делает успешно проверенные данные исходными для формы.
 * @example
 * await save(); // Если оба поля заполнены верно, isDirty станет false.
 */
async function save() {
  const result = await form.validate();
  if (result.issues) return;
  form.set(result.value, { setAsInitial: true });
  saved.value = result.value;
}

const source = `const schema = z.object({
  name: z.string().trim().min(1, 'Введите имя'),
  email: z.string().trim().pipe(z.email('Введите корректный email')),
})

const { formData, formErrors, validate, set, reset } = useForm(
  { name: '', email: '' },
  { schema, errorSource: 'schema', clearErrorsOnUpdate: true },
)

async function save() {
  const result = await validate()
  if (result.issues) return
  set(result.value, { setAsInitial: true })
}

\x3ctemplate>
  \x3cform novalidate @submit.prevent="save">
    \x3clabel>Имя \x3cinput v-model="formData.name" />\x3c/label>
    \x3cp>{{ formErrors.find(issue => issue.path?.[0] === 'name')?.message }}\x3c/p>
    \x3clabel>Email \x3cinput v-model="formData.email" type="email" />\x3c/label>
    \x3cp>{{ formErrors.find(issue => issue.path?.[0] === 'email')?.message }}\x3c/p>
    \x3cbutton type="submit">Сохранить\x3c/button>
    \x3cbutton type="button" @click="reset()">Сбросить\x3c/button>
  \x3c/form>
\x3c/template>`;
</script>

<template>
  <div class="min-w-0">
    <h1 class="text-highlighted mb-5 text-4xl font-bold tracking-tight">Рабочий пример</h1>

    <p class="leading-7">
      Форма профиля с обычным <code>v-model</code>, проверкой полей и сбросом изменений. Для запуска кода в своём
      проекте установите библиотеку и добавьте схему Zod командой <code>npm install zod</code>.
    </p>

    <CasePanel
      option="useForm"
      description="При сохранении форма проверяет поля и делает результат проверки новыми исходными данными. В этом примере данные остаются в браузере."
      :hint="[
        {
          action: 'Нажмите «Сохранить» с пустыми полями.',
          result: 'Появятся сообщения об ошибках имени и email.',
        },
        {
          action: 'Введите имя и корректный email, затем снова сохраните профиль.',
          result: 'Сообщения исчезнут, а isDirty станет false.',
        },
        {
          action: 'Измените имя и нажмите «Сбросить».',
          result: 'Форма вернётся к последнему сохранённому профилю.',
        },
      ]"
      :form="form"
      :source="source"
    >
      <form class="space-y-4" novalidate @submit.prevent="save">
        <UFormField label="Имя" :error="form.formErrors.find(issue => issue.path?.[0] === 'name')?.message">
          <UInput v-model="form.formData.name" class="w-full" />
        </UFormField>

        <UFormField label="Email" :error="form.formErrors.find(issue => issue.path?.[0] === 'email')?.message">
          <UInput v-model="form.formData.email" type="email" class="w-full" />
        </UFormField>

        <div class="flex flex-wrap gap-2">
          <UButton type="submit">Сохранить</UButton>

          <UButton type="button" color="neutral" variant="soft" @click="form.reset()">Сбросить</UButton>
        </div>

        <p v-if="saved && !form.isDirty" class="text-success text-sm" role="status">Профиль сохранён</p>
      </form>
    </CasePanel>
  </div>
</template>
