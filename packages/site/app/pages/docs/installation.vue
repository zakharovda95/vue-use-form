<script setup lang="ts">
import CommandBlock from '../../components/CommandBlock.vue';

definePageMeta({ layout: 'docs' });
useHead({ title: 'Установка' });

const packageName = '@zakharovda95/vue-use-form';
const registryCommands = [
  { manager: 'npm', command: `npm install ${packageName}` },
  { manager: 'pnpm', command: `pnpm add ${packageName}` },
  { manager: 'Yarn', command: `yarn add ${packageName}` },
  { manager: 'Bun', command: `bun add ${packageName}` },
];
const packCommand = `npm ci\nnpm pack -w ${packageName}`;
const installCommand = 'npm install ../vue-use-form/zakharovda95-vue-use-form-1.0.0.tgz';
</script>

<template>
  <div class="min-w-0 space-y-5">
    <h1 class="text-highlighted text-4xl font-bold tracking-tight">Установка</h1>

    <p class="leading-7">Библиотека работает в приложениях на Vue 3 и Nuxt.</p>

    <section class="space-y-3" aria-labelledby="registry-installation">
      <h2 id="registry-installation" class="text-highlighted text-xl font-semibold">Из реестра npm</h2>

      <p>Выполните команду своего пакетного менеджера в корне приложения.</p>

      <dl class="space-y-2">
        <div
          v-for="{ manager, command } in registryCommands"
          :key="manager"
          class="grid gap-1 sm:grid-cols-[5rem_minmax(0,1fr)] sm:items-center sm:gap-3"
        >
          <dt class="font-medium">{{ manager }}</dt>

          <dd class="min-w-0">
            <CommandBlock :command="command" />
          </dd>
        </div>
      </dl>
    </section>

    <section class="space-y-3" aria-labelledby="nuxt-installation">
      <h2 id="nuxt-installation" class="text-highlighted text-xl font-semibold">Подключение в Nuxt</h2>

      <p>
        Установите пакет той же командой в корне Nuxt-проекта. Затем импортируйте <code>useForm</code> в компоненте или
        странице. Для этого не нужно добавлять модуль в <code>nuxt.config.ts</code>.
      </p>
    </section>

    <section class="space-y-3" aria-labelledby="local-installation">
      <h2 id="local-installation" class="text-highlighted text-xl font-semibold">Из локального архива</h2>

      <p>Используйте этот способ, чтобы установить версию из исходников.</p>

      <ol class="space-y-4">
        <li class="space-y-2">
          <p>
            Соберите архив в корне
            <ULink to="https://github.com/zakharovda95/vue-use-form" class="text-primary underline">репозитория</ULink>.
            Для сборки используйте Node.js 24 LTS или новее.
          </p>

          <CommandBlock :command="packCommand" />
        </li>

        <li class="space-y-2">
          <p>В корне приложения Vue установите архив, указав путь к созданному файлу <code>.tgz</code>.</p>

          <CommandBlock :command="installCommand" />
        </li>
      </ol>
    </section>

    <UButton to="/docs/example" trailing-icon="i-lucide-arrow-right">Рабочий пример</UButton>
  </div>
</template>
