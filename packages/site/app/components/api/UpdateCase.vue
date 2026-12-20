<script setup lang="ts">
import { reactive } from 'vue';
import { useForm } from '@zakharovda95/vue-use-form';

import CasePanel from '../props/CasePanel.vue';

import ApiDetails from './ApiDetails.vue';

const form = reactive(useForm({ items: [{ sku: '' }, { sku: '' }] }));

const source = `const { formData, update } = useForm({ items: [{ id: 1, sku: '' }] })

\x3ctemplate>
  \x3cdiv v-for="(item, index) in formData.items" :key="item.id">
    \x3clabel>Артикул \x3cinput v-model="item.sku" />\x3c/label>
    \x3cbutton @click="update(['items', index, 'sku'], 'A-01')">Подставить артикул\x3c/button>
  \x3c/div>
\x3c/template>`;
</script>

<template>
  <CasePanel
    option="update"
    signature="(path, value) => void"
    description="Программно меняет одно поле по строке с точками или по кортежу ключей. Тип значения проверяется по пути. Индекс массива должен указывать на существующий элемент, иначе update() выбросит RangeError."
    hint="Заполните оба артикула кнопками, затем измените один вручную. Оба способа обновляют те же поля в formData."
    :form="form"
    :source="source"
  >
    <template #note>
      <ApiDetails member="update" />
    </template>

    <div class="space-y-4">
      <UFormField label="Первый артикул">
        <UInput v-model="form.formData.items[0]!.sku" class="w-full" />
      </UFormField>

      <UFormField label="Второй артикул">
        <UInput v-model="form.formData.items[1]!.sku" class="w-full" />
      </UFormField>

      <div class="flex flex-wrap gap-2">
        <UButton type="button" @click="form.update('items.0.sku', 'A-01')">Заполнить первый</UButton>

        <UButton type="button" variant="soft" @click="form.update(['items', 1, 'sku'], 'B-02')">
          Заполнить второй
        </UButton>
      </div>
    </div>
  </CasePanel>
</template>
