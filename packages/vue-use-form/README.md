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
