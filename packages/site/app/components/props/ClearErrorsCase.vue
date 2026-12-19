<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useForm } from '@zakharovda95/vue-use-form';

import { useToggle } from '../../composables/useToggle.js';

import CasePanel from './CasePanel.vue';

const initial = { name: 'Иван', city: '' };

const { enabled, form } = useToggle(
  reactive(useForm(initial, { clearErrorsOnUpdate: false })),
  reactive(useForm(initial, { clearErrorsOnUpdate: true })),
  false,
);

/**
 * Записывает ошибки полей и добавляет общую ошибку без пути, если проверка не прошла.
 * @example
 * check(); // На исходных данных появятся две ошибки полей и одна общая.
 */
function check() {
  const { name, city } = form.value.formData;
  const issues = [];
  if (name.trim().toLowerCase() === 'иван') issues.push({ path: ['name'], message: 'Это имя уже занято' });
  if (!city.trim()) issues.push({ path: ['city'], message: 'Укажите город' });
  if (issues.length) issues.push({ message: 'Профиль не прошёл проверку' });
  form.value.formErrors = issues;
}

const source = computed(
  () => `const { formData, formErrors } = useForm(
  { name: 'Иван', city: '' },
  { errorSource: 'manual', clearErrorsOnUpdate: ${enabled.value} },
)
function check() {
  const { name, city } = formData
  const issues = []
  if (name.trim().toLowerCase() === 'иван') issues.push({ path: ['name'], message: 'Это имя уже занято' })
  if (!city.trim()) issues.push({ path: ['city'], message: 'Укажите город' })
  if (issues.length) issues.push({ message: 'Профиль не прошёл проверку' })
  formErrors.value = issues
}

<template>
  <input v-model="formData.name" />
  <input v-model="formData.city" />
  <button @click="check()">Проверить</button>
  {{ formErrors }}
</template>`,
);
</script>

<template>
  <CasePanel
    option="clearErrorsOnUpdate"
    default-value="false"
    :description="
      enabled
        ? 'При изменении поля форма удаляет его ошибки из formErrors. Ошибки других полей остаются.'
        : 'По умолчанию ошибки остаются в formErrors, даже если вы изменили значение поля.'
    "
    :hint="[
      {
        action: 'Введите «Иван», оставьте город пустым и нажмите «Проверить».',
        result:
          'В formErrors появятся три ошибки. У двух есть path — для имени и города. У общей ошибки «Профиль не прошёл проверку» пути нет.',
      },
      {
        action: 'Замените «Иван» на «иван» и посмотрите на formErrors.',
        result: enabled
          ? 'Исчезнет только ошибка имени. Ошибка города и общая ошибка останутся.'
          : 'Все три ошибки останутся в списке.',
      },
      {
        action: 'Введите «Казань» в поле «Город».',
        result: enabled
          ? 'Ошибка города исчезнет. В formErrors останется только общая ошибка без path.'
          : 'Под городом по-прежнему будет «Укажите город», хотя поле уже заполнено.',
      },
      {
        action: 'Снова нажмите «Проверить».',
        result: 'Вы увидите общую ошибку и ошибку имени. Имя «Иван» занято независимо от регистра.',
      },
      {
        action: 'Замените имя на «Анна» и нажмите «Проверить».',
        result: 'Приложение заново заполнит formErrors. Теперь список пуст, общая ошибка тоже исчезла.',
      },
    ]"
    :form="form"
    :source="source"
  >
    <template #beforeDescription>
      <URadioGroup
        aria-label="clearErrorsOnUpdate"
        orientation="horizontal"
        class="[&_fieldset]:flex-wrap"
        :model-value="String(enabled)"
        :items="[
          { value: 'false', label: 'false — сохранять ошибки' },
          { value: 'true', label: 'true — очищать ошибки изменённого поля' },
        ]"
        @update:model-value="enabled = $event === 'true'"
      />
    </template>

    <template #note>
      <div class="space-y-2 [&_ul]:list-disc [&_ul]:pl-5">
        <strong>Как форма находит ошибки поля</strong>

        <p>При включённой очистке форма сравнивает путь изменённого поля с <code>path</code> каждой ошибки.</p>

        <ul>
          <li><code>path: ['city']</code> → <code>formData.city</code></li>
          <li><code>path: ['profile', 'name']</code> → <code>formData.profile.name</code></li>
        </ul>

        <p>
          <strong>Без <code>path</code> или с <code>path: []</code></strong> ошибка относится ко всей форме. Она
          останется в <code>formErrors</code>, даже если изменить все поля.
        </p>
      </div>

      <UAlert variant="soft" icon="i-lucide-info">
        <template #description>
          <div class="space-y-2 leading-6 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5">
            <strong>Как работает вместе с <a href="#checkSchemaOnUpdate">checkSchemaOnUpdate</a></strong>

            <p>
              Очистка сама по себе не запускает проверку. Если заданы <code>schema</code> и
              <code>checkSchemaOnUpdate: true</code>, форма
              {{
                enabled
                  ? 'сначала удаляет ошибки изменённого поля, а затем проверяет данные по схеме'
                  : 'проверяет данные по схеме без предварительной очистки ошибок'
              }}.
            </p>

            <ul aria-label="Режимы errorSource">
              <li><code>errorSource: 'manual'</code> — результат проверки не меняет <code>formErrors</code>.</li>
              <li>
                <code>errorSource: 'schema'</code> — результат проверки заменяет весь список, включая ошибки без
                <code>path</code>. Если значение всё ещё неверно, ошибка поля может появиться снова.
              </li>
            </ul>
          </div>
        </template>
      </UAlert>
    </template>

    <form class="space-y-5" @submit.prevent="check">
      <h3 class="text-highlighted text-lg font-semibold">Пользовательские ошибки</h3>

      <p class="text-error text-sm empty:hidden" role="alert">
        {{ form.formErrors.find(issue => !issue.path?.length)?.message }}
      </p>

      <UFormField label="Имя" :error="form.formErrors.find(issue => issue.path?.[0] === 'name')?.message">
        <UInput v-model="form.formData.name" class="w-full" />
      </UFormField>

      <UFormField label="Город" :error="form.formErrors.find(issue => issue.path?.[0] === 'city')?.message">
        <UInput v-model="form.formData.city" class="w-full" />
      </UFormField>

      <div class="flex flex-wrap gap-2">
        <UButton type="submit">Проверить</UButton>

        <UButton color="neutral" variant="soft" type="button" @click="form.reset()">Сбросить</UButton>
      </div>
    </form>
  </CasePanel>
</template>
