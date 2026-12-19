<script setup lang="ts">
import CheckSchemaCase from './CheckSchemaCase.vue';
import ClearErrorsCase from './ClearErrorsCase.vue';
import ErrorSourceCase from './ErrorSourceCase.vue';
import SchemaCase from './SchemaCase.vue';
import ShallowCase from './ShallowCase.vue';
import StrictCase from './StrictCase.vue';
</script>
<template>
  <main>
    <h1>useForm <small>/ Параметры</small></h1>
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
  </main>
</template>
<style>
* {
  box-sizing: border-box;
}
body {
  margin: 0;
  background: #f1f5f6;
  color: #182c36;
  font:
    16px system-ui,
    sans-serif;
}
main {
  max-width: 960px;
  margin: 8vh auto;
  padding: 0 20px;
}
small {
  font-weight: 400;
  color: #506773;
  font-size: 0.7em;
}
.panels {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  gap: 20px;
}
form,
section {
  padding: 28px;
  border-radius: 18px;
  background: white;
  min-width: 0;
}
section {
  background: #182c36;
  color: white;
}
h3 {
  margin: 0 0 22px;
  font-size: 20px;
}
label {
  display: block;
  margin-bottom: 20px;
}
input:not([type]) {
  display: block;
  width: 100%;
  margin-top: 6px;
  padding: 10px;
  border: 1px solid #b9c9cf;
  border-radius: 8px;
  font: inherit;
}
input {
  accent-color: #067567;
}
form label:has(+ .error:not(:empty)),
.error:has(+ .error) {
  margin-bottom: 6px;
}
.error:empty {
  display: none;
}
.error {
  margin: 0 0 20px;
  font-size: 14px;
  color: #b42318;
}
input[aria-invalid='true'] {
  border-color: #b42318;
}

.panels p,
.panels code {
  overflow-wrap: anywhere;
}
.modes {
  display: flex;
  flex-wrap: wrap;
  column-gap: 20px;
}
.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
button {
  border: 0;
  border-radius: 8px;
  padding: 11px 15px;
  background: #e0f3ef;
  color: #07594f;
  font: inherit;
  cursor: pointer;
}
button:first-child {
  background: #067567;
  color: white;
}
button:disabled {
  opacity: 0.5;
  cursor: default;
}
section code {
  color: #77e9c8;
}
pre {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.6;
}
article {
  margin: 42px 0;
  scroll-margin-top: 20px;
}
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 20px;
}
a {
  color: #07594f;
  text-underline-offset: 4px;
}
h2 a {
  text-decoration: none;
}
</style>
