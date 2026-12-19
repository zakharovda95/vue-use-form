import { fileURLToPath } from 'node:url';

import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  plugins: [vue()],
  resolve: {
    alias:
      command === 'serve'
        ? {
            '@zakharovda95/vue-use-form': fileURLToPath(new URL('../vue-use-form/src/index.ts', import.meta.url)),
          }
        : {},
  },
}));
