<script setup lang="ts">
import FormErrorsCase from '../../components/api/FormErrorsCase.vue';
import ProfileCase from '../../components/api/ProfileCase.vue';
import SetCase from '../../components/api/SetCase.vue';
import UpdateCase from '../../components/api/UpdateCase.vue';
import ValidationCase from '../../components/api/ValidationCase.vue';
import CodeExample from '../../components/props/CodeExample.vue';

definePageMeta({ layout: 'docs' });
useHead({ title: 'API' });

const members = ['formData', 'formErrors', 'isDirty', 'isValidating', 'set', 'reset', 'update', 'validate'];

const accessExample = `const { formData, formErrors, isDirty } = useForm({ name: '' })

formData.name = 'Анна'
formErrors.value = [{ path: ['name'], message: 'Имя уже занято' }]
isDirty.value // true

\x3ctemplate>
  \x3clabel>Имя \x3cinput v-model="formData.name" />\x3c/label>
  \x3cp v-if="formErrors.length">{{ formErrors[0]?.message }}\x3c/p>
  \x3cp v-if="isDirty">Есть несохранённые изменения\x3c/p>
\x3c/template>`;
</script>

<template>
  <div class="min-w-0">
    <h1 class="text-highlighted mb-5 text-4xl font-bold tracking-tight">API</h1>

    <p class="mb-5 leading-7">
      <code>useForm(initial, options?)</code> возвращает реактивные данные, состояние проверки и методы формы. Настройки
      второго аргумента описаны на странице <ULink to="/docs/props" class="text-primary underline">Props</ULink>.
    </p>

    <nav class="flex flex-wrap gap-2" aria-label="Результат useForm">
      <UButton v-for="member in members" :key="member" variant="soft" size="sm" :to="'#' + member">
        <code>{{ member }}</code>
      </UButton>
    </nav>

    <section class="mt-8 space-y-4" aria-labelledby="reading-form-state">
      <h2 id="reading-form-state" class="text-highlighted text-2xl font-semibold tracking-tight">
        Доступ к данным в скрипте и шаблоне
      </h2>

      <p class="leading-7">
        <code>formData</code> создан через Vue <code>reactive()</code>. В скрипте и в шаблоне к его полям обращаются
        напрямую, например <code>formData.name</code>.
      </p>

      <p class="leading-7">
        <code>formErrors</code> — это <code>ref</code>, а <code>isDirty</code> — вычисляемое значение
        (<code>computed</code>). В скрипте их значения доступны через <code>.value</code>. Если достать их из
        <code>useForm()</code> как отдельные переменные верхнего уровня в <code>&lt;script setup&gt;</code>, Vue
        автоматически разворачивает их в шаблоне. Там можно писать <code>formErrors[0]?.message</code> и
        <code>v-if="isDirty"</code>.
      </p>

      <CodeExample option="form-state" :source="accessExample" />
    </section>

    <ProfileCase member="formData" />
    <FormErrorsCase />
    <ProfileCase member="isDirty" />
    <ValidationCase member="isValidating" />
    <SetCase />
    <ProfileCase member="reset" />
    <UpdateCase />
    <ValidationCase member="validate" />
  </div>
</template>
