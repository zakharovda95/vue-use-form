import prettier from 'eslint-config-prettier';
import withNuxt from './.nuxt/eslint.config.mjs';
import simpleImportSort from 'eslint-plugin-simple-import-sort';

export default withNuxt(
  {
    files: ['**/*.{ts,mts,tsx,vue}'],
    languageOptions: {
      parserOptions: { tsconfigRootDir: import.meta.dirname },
    },
    plugins: { 'simple-import-sort': simpleImportSort },
    rules: {
      'vue/no-v-text-v-html-on-component': 'off',
      'vue/no-v-html': 'off',
      'simple-import-sort/imports': [
        'error',
        {
          groups: [
            ['^node:'],
            ['^vue', '^@?\\w'],
            ['^@/app', '^@/', '^~/'],
            ['^@/components', '^~/components'],
            ['^~/pages', '^~/layouts', '^@/pages', '^@/layouts'],
            ['^\\.\\.(?!/?$)', '^\\.\\./?$'],
            ['^\\./(?=.*/)(?!/?$)', '^\\.(?!/?$)', '^\\./?$'],
            ['^.+\\.s?css$'],
          ],
        },
      ],
      'simple-import-sort/exports': 'error',
      '@typescript-eslint/no-extraneous-class': 'off',
    },
  },
  prettier,
);
