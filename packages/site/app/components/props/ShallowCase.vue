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
      <URadioGroup
        aria-label="shallow"
        orientation="horizontal"
        class="[&_fieldset]:flex-wrap"
        :model-value="String(enabled)"
        :items="[
          { value: 'false', label: 'false — все уровни' },
          { value: 'true', label: 'true — только верхний уровень' },
        ]"
        @update:model-value="enabled = $event === 'true'"
      />
    </template>

    <template #note>
      <UAlert variant="soft" icon="i-lucide-info">
        <template #description>
          <strong>Важно. <code>shallow</code> влияет только на типизацию.</strong>
          В обоих режимах вложенные поля остаются реактивными. Форма не добавляет пропущенные поля автоматически.
        </template>
      </UAlert>

      <div class="bg-muted grid gap-2 rounded-lg p-4">
        <code>type Address = { address: { apartment?: string } }</code>
        <code>useForm&lt;Address&gt;({ address: {} }, { shallow: {{ enabled }} })</code>
        <strong :class="enabled ? 'text-success' : 'text-error'">
          {{
            enabled
              ? 'TypeScript принимает пустой объект address.'
              : 'Ошибка TypeScript — в address нет обязательного поля apartment.'
          }}
        </strong>
        <span v-if="!enabled">Передайте <code>{ address: { apartment: '' } }</code>, как в форме ниже.</span>
      </div>
    </template>

    <form class="space-y-5" @submit.prevent>
      <h3 class="text-highlighted text-lg font-semibold">Адрес</h3>

      <UFormField label="Квартира">
        <UInput v-model="form.formData.address.apartment" class="w-full" placeholder="Например, 42" />
      </UFormField>

      <UButton color="neutral" variant="soft" type="button" @click="form.reset()">Сбросить адрес</UButton>
    </form>

    <template #state>
      <code>Тип address.apartment — {{ enabled ? 'string | undefined' : 'string' }}</code>
      <pre>address.apartment = {{ JSON.stringify(form.formData.address.apartment) ?? 'undefined' }}</pre>
    </template>
  </CasePanel>
</template>
