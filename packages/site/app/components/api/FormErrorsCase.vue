<script setup lang="ts">
import { reactive } from 'vue';
import { useForm } from '@zakharovda95/vue-use-form';

import CasePanel from '../props/CasePanel.vue';

import ApiDetails from './ApiDetails.vue';

const form = reactive(useForm({ email: 'anna@example.com' }, { clearErrorsOnUpdate: true }));
const issues = [{ path: ['email'], message: 'Этот email уже используется' }, { message: 'Профиль не сохранён' }];

const source = `const { formData, formErrors } = useForm(
  { email: 'anna@example.com' },
  { clearErrorsOnUpdate: true },
)

formErrors.value = [
  { path: ['email'], message: 'Этот email уже используется' },
  { message: 'Профиль не сохранён' },
]

\x3ctemplate>
  \x3clabel>Email \x3cinput v-model="formData.email" type="email" />\x3c/label>
  \x3cp v-for="(issue, index) in formErrors" :key="index">{{ issue.message }}\x3c/p>
\x3c/template>`;
</script>

<template>
  <CasePanel
    option="formErrors"
    signature="Ref<readonly StandardSchemaV1.Issue[]>"
    description="Список ошибок формы. У каждой ошибки есть message. Необязательный path указывает на конкретное поле, а ошибка без пути относится ко всей форме."
    hint="Нажмите «Показать ошибки», затем измените email. При включённом clearErrorsOnUpdate исчезнет только сообщение под полем."
    :form="form"
    :source="source"
  >
    <template #note>
      <ApiDetails member="formErrors" />
    </template>

    <div class="space-y-4">
      <UFormField label="Email" :error="form.formErrors.find(issue => issue.path?.[0] === 'email')?.message">
        <UInput v-model="form.formData.email" type="email" class="w-full" />
      </UFormField>

      <p v-if="form.formErrors.some(issue => !issue.path)" class="text-error text-sm" role="status">
        {{ form.formErrors.find(issue => !issue.path)?.message }}
      </p>

      <UButton type="button" @click="form.formErrors = issues">Показать ошибки</UButton>
    </div>
  </CasePanel>
</template>
