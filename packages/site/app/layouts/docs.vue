<script setup lang="ts">
const navigation = [
  [
    { label: 'Начало работы', type: 'label' as const },
    { label: 'Установка', to: '/docs/installation' },
    { label: 'Рабочий пример', to: '/docs/example' },
  ],
  [
    { label: 'Справочник', type: 'label' as const },
    { label: 'API', to: '/docs/api' },
    { label: 'Props', to: '/docs/props' },
  ],
];
</script>

<template>
  <UContainer
    as="main"
    class="docs-content max-w-docs grid items-start gap-8 py-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12"
  >
    <UNavigationMenu
      class="w-full min-w-0 max-lg:grid max-lg:grid-cols-2 max-lg:gap-x-3 lg:sticky lg:top-24"
      orientation="vertical"
      :items="navigation"
      :ui="{ separator: 'max-lg:hidden' }"
      aria-label="Разделы документации"
    />

    <div class="min-w-0">
      <slot />
    </div>
  </UContainer>
</template>
