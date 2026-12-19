<script setup lang="ts">
const navigation = [
  [
    { label: 'Начало работы', type: 'label' as const },
    { label: 'Getting Started', to: '/docs', exact: true },
    { label: 'Установка', to: '/docs/installation' },
  ],
  [
    { label: 'Справочник', type: 'label' as const },
    { label: 'Props', to: '/docs/props' },
    { label: 'API', to: '/docs/api' },
  ],
];
</script>

<template>
  <UContainer as="main" class="max-w-docs grid items-start gap-8 py-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
    <UNavigationMenu
      class="max-lg:grid max-lg:grid-cols-2 lg:sticky lg:top-24"
      orientation="vertical"
      :items="navigation"
      aria-label="Разделы документации"
    />

    <div class="min-w-0">
      <slot />
    </div>
  </UContainer>
</template>
