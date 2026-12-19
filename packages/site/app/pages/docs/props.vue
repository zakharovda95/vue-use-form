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
  <div class="examples">
    <h1>Props</h1>
    <nav>
      <a
        v-for="option in ['errorSource', 'schema', 'checkSchemaOnUpdate', 'clearErrorsOnUpdate', 'strict', 'shallow']"
        :key="option"
        :href="'#' + option"
        >{{ option }}</a
      >
    </nav>
    <ErrorSourceCase />
    <SchemaCase />
    <CheckSchemaCase />
    <ClearErrorsCase />
    <StrictCase />
    <ShallowCase />
  </div>
</template>
