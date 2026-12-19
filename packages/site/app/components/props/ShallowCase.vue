<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useForm } from '@zakharovda95/vue-use-form';

import CasePanel from './CasePanel.vue';

type Address = { address: { apartment?: string } };
const enabled = ref(false);
const full = reactive(useForm<Address>({ address: { apartment: '' } }, { shallow: false }));
const partial = reactive(useForm<Address>({ address: {} }, { shallow: true }));
const form = computed(() => (enabled.value ? partial : full));
const source = computed(
  () => `type Address = { address: { apartment?: string } }

const { formData } = useForm<Address>(
  { address: ${enabled.value ? '{}' : "{ apartment: '' }"} },
  { shallow: ${enabled.value} },
)

<template>
  <input v-model="formData.address.apartment" />
</template>`,
);
</script>
<template>
  <CasePanel
    option="shallow"
    default-value="false"
    :description="
      enabled
        ? 'TypeScript требует начальное значение для address. Внутри объекта сохраняются правила исходного типа, поэтому apartment можно пропустить.'
        : 'TypeScript требует начальные значения и для вложенных полей. Даже если apartment отмечено знаком ?, при создании формы нужно передать строку.'
    "
    :hint="[
      {
        action: 'Нажмите «Сбросить адрес» и посмотрите на formData.',
        result: enabled
          ? 'Внутри address нет ключа apartment. При чтении вы получите undefined.'
          : 'Ключ apartment уже есть. Его значение — пустая строка.',
      },
      {
        action: 'Введите «42» и снова нажмите «Сбросить адрес».',
        result: enabled
          ? 'В address появится apartment со значением «42». После сброса ключ исчезнет.'
          : 'Значение apartment изменится на «42». После сброса оно снова станет пустой строкой.',
      },
    ]"
    :form="form"
    :source="source"
  >
    <template #beforeDescription>
      <div class="modes">
        <label><input v-model="enabled" type="radio" :value="false" /> false — все уровни</label>
        <label><input v-model="enabled" type="radio" :value="true" /> true — только верхний уровень</label>
      </div>
    </template>
    <template #note>
      <p class="note">
        <strong>Важно. <code>shallow</code> влияет только на типизацию.</strong>
        В обоих режимах вложенные поля остаются реактивными. Форма не добавляет пропущенные поля автоматически.
      </p>
      <div class="example">
        <code>type Address = { address: { apartment?: string } }</code>
        <code>useForm&lt;Address&gt;({ address: {} }, { shallow: {{ enabled }} })</code>
        <strong :class="{ invalid: !enabled }">{{
          enabled
            ? 'TypeScript принимает пустой объект address.'
            : 'Ошибка TypeScript — в address нет обязательного поля apartment.'
        }}</strong>
        <span v-if="!enabled">Передайте <code>{ address: { apartment: '' } }</code>, как в форме ниже.</span>
      </div>
    </template>
    <form @submit.prevent>
      <h3>Адрес</h3>
      <label>Квартира<input v-model="form.formData.address.apartment" placeholder="Например, 42" /></label>
      <button type="button" @click="form.reset()">Сбросить адрес</button>
    </form>
    <template #state>
      <code>Тип address.apartment — {{ enabled ? 'string | undefined' : 'string' }}</code>
      <pre>address.apartment = {{ JSON.stringify(form.formData.address.apartment) ?? 'undefined' }}</pre>
    </template>
  </CasePanel>
</template>

<style scoped>
.example {
  display: grid;
  gap: 8px;
  padding: 16px;
  margin-block: 16px;
  background: white;
  border-radius: 10px;
  overflow-wrap: anywhere;
  line-height: 1.5;
}
.example strong {
  color: #067567;
}
.example .invalid {
  color: #b42318;
}
</style>
