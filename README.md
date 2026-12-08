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

- `useForm<Model>(initial)` требует заполненные начальные значения. Опция `shallow: true` применяет это требование только к полям верхнего уровня.
- `update()` принимает строку с точками или кортеж сегментов. Индекс должен указывать на существующий элемент массива.
- `isDirty` сравнивает данные с исходным снимком. Опция `strict: true` учитывает порядок ключей объектов.
- `set()` по умолчанию очищает ошибки. Опция `setAsInitial: true` сохраняет новые данные как исходные. `reset()` восстанавливает исходные данные и очищает ошибки.
- `validate()` возвращает результат схемы в формате Standard Schema. Без схемы он возвращает снимок данных как успешный результат. Для автоматической проверки при редактировании включи `checkSchemaOnUpdate`. С `errorSource: 'schema'` результат проверки обновляет `formErrors`. По умолчанию список заполняется приложением.

## Разработка

Для разработки используй Node.js 24 LTS или новее.

```sh
npm ci
npm run dev
npm run check
npm pack --dry-run
```

`dev` пересобирает ESM при изменениях в исходниках. `build` собирает ESM и декларации TypeScript в `dist/`. `check` запускает ESLint, проверку Prettier, TypeScript и тесты Vitest через публичный импорт пакета. Для автоформатирования используй `npm run format`.

## Версии

Первая публикация запланирована с версией `1.0.0`. Для следующих релизов используй `npm run release:patch`, `npm run release:minor` или `npm run release:major`. Те же команды доступны через `bash scripts/bump-version.sh patch|minor|major` с одним аргументом.

Команды запускают проверки и обновляют `package.json` и `package-lock.json`. Коммит, тег и публикация выполняются отдельно.
