<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useForm } from '@zakharovda95/vue-use-form';

import CasePanel from '../props/CasePanel.vue';

import ApiDetails from './ApiDetails.vue';

const props = defineProps<{ member: 'formData' | 'isDirty' | 'reset' }>();
const form = reactive(useForm({ profile: { name: 'Анна' } }));

const examples = {
  formData: {
    signature: 'Data',
    description: 'Реактивный объект с текущими данными формы. Вложенные поля можно напрямую привязывать через v-model.',
    hint: 'Измените имя. В панели состояния сразу обновится formData.profile.name.',
    exports: 'formData',
    output: '  <pre>{{ formData }}</pre>',
  },
  isDirty: {
    signature: 'ComputedRef<boolean>',
    description: 'Показывает, отличаются ли текущие данные от исходных. Значение вычисляется на основе всей формы.',
    hint: 'Замените «Анна» на другое имя. Затем снова введите «Анна» и посмотрите, как isDirty вернётся в false.',
    exports: 'formData, isDirty',
    output: '  <p>isDirty = {{ isDirty }}</p>',
  },
  reset: {
    signature: '() => void',
    description: 'Восстанавливает исходные данные и очищает formErrors. После сброса isDirty становится false.',
    hint: 'Измените имя, нажмите «Добавить ошибку», затем «Сбросить». Имя вернётся к «Анна», а ошибка исчезнет.',
    exports: 'formData, reset',
    output: '  \x3cbutton @click="reset()">Отменить изменения\x3c/button>',
  },
};

const example = computed(() => examples[props.member]);
const source = computed(
  () => `const { ${example.value.exports} } = useForm({ profile: { name: 'Анна' } })

\x3ctemplate>
  \x3clabel>Имя \x3cinput v-model="formData.profile.name" />\x3c/label>
${example.value.output}
\x3c/template>`,
);
</script>

<template>
  <CasePanel
    :option="member"
    :signature="example.signature"
    :description="example.description"
    :hint="example.hint"
    :form="form"
    :source="source"
  >
    <template #note>
      <ApiDetails :member="member" />
    </template>

    <div class="space-y-4">
      <UFormField label="Имя" :error="form.formErrors[0]?.message">
        <UInput v-model="form.formData.profile.name" class="w-full" />
      </UFormField>

      <div v-if="member === 'reset'" class="flex flex-wrap gap-2">
        <UButton type="button" @click="form.formErrors = [{ path: ['profile', 'name'], message: 'Имя занято' }]">
          Добавить ошибку
        </UButton>

        <UButton type="button" color="neutral" variant="soft" @click="form.reset()">Сбросить</UButton>
      </div>
    </div>
  </CasePanel>
</template>
