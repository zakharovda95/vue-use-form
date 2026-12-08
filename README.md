# @zakharovda95/vue-use-form

Каркас библиотеки для реактивной работы с формами во Vue 3. Публичный API появится после согласования контракта компосабла.

## Разработка

Для разработки используй Node.js 24 LTS или новее.

```sh
npm ci
npm run dev
npm run check
npm pack --dry-run
```

`dev` пересобирает ESM при изменениях в исходниках. `build` собирает ESM и декларации TypeScript в `dist/`. `check` запускает ESLint, проверку Prettier, TypeScript и проверку импортов пакета. Для автоформатирования используй `npm run format`.

## Версии

Первая публикация запланирована с версией `1.0.0`. Для следующих релизов используй `npm run release:patch`, `npm run release:minor` или `npm run release:major`. Те же команды доступны через `bash scripts/bump-version.sh patch|minor|major` с одним аргументом.

Команды запускают проверки и обновляют `package.json` и `package-lock.json`. Коммит, тег и публикация выполняются отдельно.
