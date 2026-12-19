<script setup lang="ts">
useHead({ titleTemplate: '%s · vue-use-form', title: 'Документация' });
</script>
<template>
  <header class="bar">
    <nav class="wrap">
      <NuxtLink to="/" class="brand"
        ><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="9" fill="#08765e" />
          <path
            d="M7 16l6 6L25 10"
            stroke="white"
            fill="none"
            stroke-width="3.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          /></svg
        >vue-use-form</NuxtLink
      >
      <NuxtLink to="/docs/props">Документация</NuxtLink>
      <a href="https://github.com/zakharovda95/vue-use-form" aria-label="GitHub">GitHub ↗</a>
    </nav>
  </header>
  <NuxtLayout><NuxtPage /></NuxtLayout>
</template>
