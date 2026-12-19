import { fileURLToPath } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  modules: ['@nuxt/eslint'],
  vite: { plugins: [tailwindcss()] },
  devtools: { enabled: false },
  css: ['~/assets/css/main.css', '~/assets/css/examples.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      meta: [
        {
          name: 'description',
          content: 'Документация vue-use-form для Vue 3. Интерактивные примеры настройки форм и валидации.',
        },
      ],
    },
  },
  $development: {
    alias: { '@zakharovda95/vue-use-form': fileURLToPath(new URL('../vue-use-form/src/index.ts', import.meta.url)) },
  },
});
