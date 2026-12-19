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
    <template #settings
      ><label><input v-model="enabled" type="checkbox" /> Учитывать порядок ключей</label></template
    >
    <form @submit.prevent="reverseKeys">
      <h3>Профиль</h3>
      <label>Имя<input v-model="form.formData.profile.name" /></label>
      <label>Город<input v-model="form.formData.profile.city" /></label>
      <div class="actions">
        <button>Поменять порядок ключей</button><button type="button" @click="form.reset()">Сбросить</button>
      </div>
    </form>
  </CasePanel>
</template>
