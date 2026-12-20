# @zakharovda95/vue-use-form

Композабл для реактивных форм во Vue 3.

```ts
import { useForm } from '@zakharovda95/vue-use-form';

const { formData, formErrors, isDirty, update, set, reset } = useForm(
  { profile: { name: '' }, items: [{ quantity: 1 }] },
  { clearErrorsOnUpdate: true },
);

formData.profile.name = 'Анна'; // В шаблоне можно использовать v-model.
update(['items', 0, 'quantity'], 2);
formErrors.value = [{ path: ['profile', 'name'], message: 'Имя уже используется' }];
set(formData, { setAsInitial: true, clearErrors: false });
reset();
```

- `useForm<Model>(initial)` требует начальные ключи на всех уровнях. Значения могут быть `null` или `undefined`, если это допускает модель, например `useForm<{ date: Date | null }>({ date: null })`. Опция `shallow: true` требует ключи только на верхнем уровне.
- `update()` принимает строку с точками или кортеж сегментов. Индекс должен указывать на существующий элемент массива.
- `isDirty` сравнивает данные с исходным снимком. Опция `strict: true` учитывает порядок ключей объектов.
- `set()` по умолчанию очищает ошибки. Опция `setAsInitial: true` сохраняет новые данные как исходные. `reset()` восстанавливает исходные данные и очищает ошибки.
- `validate()` возвращает результат схемы в формате Standard Schema. Без схемы он возвращает снимок данных как успешный результат. Для автоматической проверки при редактировании включи `checkSchemaOnUpdate`. С `errorSource: 'schema'` результат проверки обновляет `formErrors`. По умолчанию список заполняется приложением.
- `isValidating` показывает, ждёт ли форма результат последней асинхронной проверки. `set()` и `reset()` сбрасывают это состояние.

## Разработка

Для разработки используй Node.js 24 LTS или новее.

```sh
npm ci
npm run dev
npm run check
npm pack --dry-run -w packages/vue-use-form
```

`npm run dev` запускает сайт на Nuxt 4 с горячим обновлением исходников библиотеки. Страницы находятся в `packages/site/app/pages/`, интерактивные примеры — в `packages/site/app/components/props/`. Данные форм остаются в браузере.

- `npm run build` собирает библиотеку и декларации в `packages/vue-use-form/dist/`.
- `npm run dev:lib` пересобирает ESM при изменениях.
- `npm run build:site` собирает библиотеку и затем пререндерит сайт через публичный импорт. Для публикации на статическом хостинге используй содержимое `packages/site/.output/public/`.
- `npm run check` запускает ESLint, Prettier, TypeScript, Vitest и сборку обоих пакетов. Для автоформатирования используй `npm run format`.

## Версии

Первая публикация запланирована с версией `1.0.0`. Для следующих релизов используй `npm run release:patch`, `npm run release:minor` или `npm run release:major`. Те же команды доступны через `bash scripts/bump-version.sh patch|minor|major` с одним аргументом.

Команды запускают проверки и обновляют `packages/vue-use-form/package.json` и `package-lock.json`. Коммит, тег и публикация выполняются отдельно.
