<script setup lang="ts">
import CheckSchemaCase from '../../components/props/CheckSchemaCase.vue';
import ClearErrorsCase from '../../components/props/ClearErrorsCase.vue';
import ErrorSourceCase from '../../components/props/ErrorSourceCase.vue';
import SchemaCase from '../../components/props/SchemaCase.vue';
import ShallowCase from '../../components/props/ShallowCase.vue';
import StrictCase from '../../components/props/StrictCase.vue';

definePageMeta({ layout: 'docs' });
useHead({ title: 'Props' });
</script>

<template>
  <div class="min-w-0">
    <h1 class="text-highlighted mb-5 text-4xl font-bold tracking-tight">Props</h1>

    <nav class="flex flex-wrap gap-2" aria-label="Параметры формы">
      <UButton
        v-for="option in ['errorSource', 'schema', 'checkSchemaOnUpdate', 'clearErrorsOnUpdate', 'strict', 'shallow']"
        :key="option"
        variant="soft"
        size="sm"
        :to="'#' + option"
      >
        <code>{{ option }}</code>
      </UButton>
    </nav>

    <ErrorSourceCase />
    <SchemaCase />
    <CheckSchemaCase />
    <ClearErrorsCase />
    <StrictCase />
    <ShallowCase />
  </div>
</template>
