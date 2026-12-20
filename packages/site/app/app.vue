<script setup lang="ts">
useHead({ titleTemplate: '%s · vue-use-form', title: 'Документация' });
</script>

<template>
  <UApp>
    <header class="border-default bg-default/95 sticky top-0 z-40 border-b backdrop-blur">
      <UContainer class="max-w-docs flex h-16 items-center gap-2 sm:gap-5">
        <ULink to="/" class="text-highlighted mr-auto flex items-center gap-2 font-bold sm:text-lg">
          <UIcon name="i-lucide-square-check" class="text-primary size-6" />
          vue-use-form
        </ULink>

        <UButton
          to="/docs/installation"
          variant="link"
          color="neutral"
          aria-label="Документация"
          icon="i-lucide-book-open"
        >
          <span class="hidden sm:inline">Документация</span>
        </UButton>

        <UColorModeSwitch aria-label="Тёмная тема" />

        <UButton
          to="https://github.com/zakharovda95/vue-use-form"
          color="neutral"
          variant="ghost"
          aria-label="GitHub"
          icon="i-lucide-github"
        />
      </UContainer>
    </header>

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
