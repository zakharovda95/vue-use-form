<template>
  <main class="wrap docs">
    <aside>
      <nav aria-label="Разделы документации">
        <strong>Начало работы</strong>
        <NuxtLink to="/docs">Getting Started</NuxtLink>
        <NuxtLink to="/docs/installation">Установка</NuxtLink>
        <strong>Справочник</strong>
        <NuxtLink to="/docs/props">Props</NuxtLink>
        <NuxtLink to="/docs/api">API</NuxtLink>
      </nav>
    </aside>
    <div class="min-w-0"><slot /></div>
  </main>
</template>
