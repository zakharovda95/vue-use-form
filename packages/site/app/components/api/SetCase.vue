<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useForm } from '@zakharovda95/vue-use-form';

import CasePanel from '../props/CasePanel.vue';

import ApiDetails from './ApiDetails.vue';

const form = reactive(useForm({ name: 'Анна', city: 'Казань' }));
const saved = { name: 'Мария', city: 'Пермь' };
const setAsInitial = ref(false);
const clearErrors = ref(true);

const source = `const { set, reset, isDirty } = useForm({ name: 'Анна', city: 'Казань' })

// Подставить черновик и сохранить возможность вернуться к исходному профилю.
set({ name: 'Мария', city: 'Пермь' })
reset() // Снова «Анна», «Казань».

// После сохранения использовать ответ сервера как новые исходные данные.
set({ name: 'Мария', city: 'Пермь' }, { setAsInitial: true })
isDirty.value // false`;
</script>

<template>
  <CasePanel
    option="set"
    signature="(data: Data, options?: SetOptions) => void"
    description="Заменяет данные формы целиком. По умолчанию очищает ошибки. Опция setAsInitial меняет исходные данные для isDirty и reset()."
    :hint="[
      {
        action: 'Загрузите профиль, затем нажмите «Сбросить».',
        result: 'Форма вернётся к исходным значениям «Анна» и «Казань».',
      },
      {
        action: 'Включите «Сделать исходными», добавьте ошибку и снимите «Очистить ошибки». Загрузите профиль снова.',
        result: '«Мария» и «Пермь» станут исходными, isDirty будет false, а ошибка останется.',
      },
    ]"
    :form="form"
    :source="source"
  >
    <template #note>
      <ApiDetails member="set" />
    </template>

    <div class="space-y-4">
      <UFormField label="Имя">
        <UInput v-model="form.formData.name" class="w-full" />
      </UFormField>

      <UFormField label="Город" :error="form.formErrors[0]?.message">
        <UInput v-model="form.formData.city" class="w-full" />
      </UFormField>

      <UCheckbox v-model="setAsInitial" label="Сделать исходными" />
      <UCheckbox v-model="clearErrors" label="Очистить ошибки" />

      <div class="flex flex-wrap gap-2">
        <UButton type="button" @click="form.set(saved, { setAsInitial, clearErrors })">Загрузить профиль</UButton>

        <UButton
          type="button"
          variant="soft"
          @click="form.formErrors = [{ path: ['city'], message: 'Проверьте город' }]"
        >
          Добавить ошибку
        </UButton>

        <UButton type="button" color="neutral" variant="soft" @click="form.reset()">Сбросить</UButton>
      </div>
    </div>
  </CasePanel>
</template>
