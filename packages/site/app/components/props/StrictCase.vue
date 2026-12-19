<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useForm } from '@zakharovda95/vue-use-form';

import { useToggle } from '../../composables/useToggle.js';

import CasePanel from './CasePanel.vue';

const initial = { profile: { name: 'Анна', city: 'Казань' } };

const { enabled, form } = useToggle(reactive(useForm(initial)), reactive(useForm(initial, { strict: true })));

/**
 * Меняет только порядок ключей профиля.
 * @example
 * reverseKeys(); // После сброса первым ключом станет city.
 */
function reverseKeys() {
  const { profile } = form.value.formData;
  const { name, city } = profile;
  form.value.formData.profile = Object.keys(profile)[0] === 'name' ? { city, name } : { name, city };
}

const source = computed(
  () => `const { formData, isDirty } = useForm(
  { profile: { name: 'Анна', city: 'Казань' } },
  { strict: ${enabled.value} },
)

<template>
  <button @click="formData.profile = { city: 'Казань', name: 'Анна' }">
    Поменять порядок ключей
  </button>
  {{ isDirty }}
</template>`,
);
</script>

<template>
  <CasePanel
    option="strict"
    default-value="false"
    description="Учитывает порядок ключей объектов при вычислении isDirty. Если опция выключена, перестановка ключей с теми же значениями не считается изменением. Порядок элементов массива важен всегда."
    hint="Поменяйте порядок ключей, затем включите strict и проследите за isDirty."
    :form="form"
    :source="source"
  >
    <template #settings>
      <UCheckbox v-model="enabled" label="Учитывать порядок ключей" />
    </template>

    <form class="space-y-5" @submit.prevent="reverseKeys">
      <h3 class="text-highlighted text-lg font-semibold">Профиль</h3>

      <UFormField label="Имя">
        <UInput v-model="form.formData.profile.name" class="w-full" />
      </UFormField>

      <UFormField label="Город">
        <UInput v-model="form.formData.profile.city" class="w-full" />
      </UFormField>

      <div class="flex flex-wrap gap-2">
        <UButton type="submit">Поменять порядок ключей</UButton>

        <UButton color="neutral" variant="soft" type="button" @click="form.reset()">Сбросить</UButton>
      </div>
    </form>
  </CasePanel>
</template>
