import { Blob, File } from 'node:buffer';
import { existsSync } from 'node:fs';
import { URL } from 'node:url';

import { useForm } from '@zakharovda95/vue-use-form';
import { expect, test } from 'vitest';
import { nextTick } from 'vue';

test('Пакет можно импортировать по имени, и в сборке есть декларации типов.', async () => {
  const packageName = '@zakharovda95/vue-use-form';
  expect(await import(packageName)).toBeTruthy();
  expect(existsSync(new URL('../packages/vue-use-form/dist/index.d.ts', import.meta.url))).toBeTruthy();
});

test('Форма копирует исходные данные и даты, сохраняя ссылки на вложения.', () => {
  const created = new Date(10);
  const attachment = new File(['text'], 'test.txt');
  const input = { nested: { first: 1, second: 2 }, created, attachments: [attachment] };
  const form = useForm(input);
  const strict = useForm(input, { strict: true });

  expect(form.formData.created).not.toBe(created);
  expect(form.formData.attachments[0]).toBe(attachment);
  input.nested.first = 9;
  created.setTime(30);
  expect(form.formData.nested.first).toBe(1);
  expect(form.formData.created.getTime()).toBe(10);
  expect(form.isDirty.value).toBe(false);

  form.formData.nested = { second: 2, first: 1 };
  strict.formData.nested = { second: 2, first: 1 };
  expect(form.isDirty.value).toBe(false);
  expect(strict.isDirty.value).toBe(true);

  form.update('created', new Date(11));
  expect(form.isDirty.value).toBe(true);
  form.reset();
  expect(form.formData.created.getTime()).toBe(10);
  expect(form.formData.attachments[0]).toBe(attachment);
  expect(form.isDirty.value).toBe(false);
});

test('Прямая правка полей с null и undefined меняет isDirty, а reset возвращает исходные значения.', () => {
  const { formData, isDirty, reset } = useForm({ date: null, profile: { note: undefined } });

  expect(isDirty.value).toBe(false);
  formData.date = new Date(10);
  expect(isDirty.value).toBe(true);
  formData.date = null;
  expect(isDirty.value).toBe(false);
  formData.profile.note = 'Текст';
  expect(isDirty.value).toBe(true);
  formData.date = new Date(20);

  reset();
  expect(formData).toStrictEqual({ date: null, profile: { note: undefined } });
  expect(isDirty.value).toBe(false);
});

test('Метод update меняет вложенное поле после заполнения объекта с исходным null или undefined.', () => {
  const form = useForm({ profile: null, address: undefined });

  expect(() => form.update('profile.name', 'Анна')).toThrow(RangeError);
  form.formData.profile = { name: '' };
  form.update('profile.name', 'Анна');
  form.update('address', { city: '' });
  form.update(['address', 'city'], 'Москва');
  expect(() => form.update('address.street', 'Новая')).toThrow(RangeError);
  expect(form.formData).toStrictEqual({ profile: { name: 'Анна' }, address: { city: 'Москва' } });

  form.reset();
  expect(form.formData).toStrictEqual({ profile: null, address: undefined });
});

test('Метод update принимает существующие пути и отклоняет недопустимые.', () => {
  const form = useForm({ items: [], original: 1 });
  form.formData.items.push({ quantity: 1 });
  form.update(['items', 0, 'quantity'], 2);
  expect(form.formData.items[0].quantity).toBe(2);
  const issues = [{ path: ['original'], message: 'Keep' }];
  form.formErrors.value = issues;

  for (const path of ['items.1.quantity', 'items.0.missing', 'items.01', ['items', -1], []]) {
    expect(() => form.update(path, 9)).toThrow(RangeError);
  }
  expect(form.formData.items[0].quantity).toBe(2);
  expect(form.formErrors.value).toBe(issues);

  form.set({ newer: 4, items: [] }, { clearErrors: false });
  expect(() => form.update('newer', 8)).toThrow(RangeError);
  form.set({ newer: 4, items: [] }, { setAsInitial: true, clearErrors: false });
  expect(form.formErrors.value).toBe(issues);
  expect(form.isDirty.value).toBe(false);
  form.update('newer', 8);
  form.reset();
  expect(form.formData).toEqual({ newer: 4, items: [] });
  expect(form.formErrors.value).toEqual([]);
  form.formErrors.value = issues;
  form.set({ newer: 5, items: [] });
  expect(form.formErrors.value).toEqual([]);
});

test('Прямая правка и вызов update удаляют ошибки только по затронутым путям.', () => {
  const rows = [
    { sku: 'A', quantity: 1 },
    { sku: 'B', quantity: 2 },
  ];
  const form = useForm({ items: rows, note: '' }, { clearErrorsOnUpdate: true, shallow: true });
  const issues = [
    { path: [], message: 'Form' },
    { message: 'Other form issue' },
    { path: ['items'], message: 'Array' },
    { path: ['items', { key: 0 }, 'sku'], message: 'First SKU' },
    { path: ['items', 0, 'quantity'], message: 'Quantity' },
    { path: ['items', 1, 'sku'], message: 'Second SKU' },
    { path: ['note'], message: 'Note' },
  ];
  const messages = () => form.formErrors.value.map(({ message }) => message);
  const outside = ['Form', 'Other form issue', 'Note'];

  form.formErrors.value = issues;
  form.formData.items[0].sku = 'A';
  expect(form.formErrors.value).toBe(issues);
  form.formData.items[0].sku = 'C';
  expect(messages()).toEqual(['Form', 'Other form issue', 'Quantity', 'Second SKU', 'Note']);

  for (const change of [
    () => form.update('items', [...form.formData.items]),
    () => {
      form.formData.items = [...form.formData.items];
    },
    () => form.formData.items.push({ sku: 'D', quantity: 3 }),
    () => form.formData.items.splice(0, 1),
    () => form.formData.items.reverse(),
  ]) {
    form.set({ items: rows, note: 'Edited' }, { clearErrors: false });
    expect(form.formErrors.value.length > 0).toBe(true);
    form.formErrors.value = issues;
    change();
    expect(messages()).toEqual(outside);
  }

  form.formErrors.value = issues;
  form.set({ items: [], note: 'Replaced' }, { setAsInitial: true, clearErrors: false });
  expect(form.formErrors.value).toBe(issues);
  form.update('note', 'Edited again');
  expect(messages()).toEqual(issues.slice(0, -1).map(({ message }) => message));
});

test('Проверка возвращает преобразованное значение и по умолчанию сохраняет ошибки приложения.', async () => {
  const schema = makeSchema(data => ({ value: Number(data.amount) }));
  const form = useForm({ amount: '42' }, { schema });
  const issues = [{ message: 'Ошибка приложения' }];
  form.formErrors.value = issues;
  expect(await form.validate()).toEqual({ value: 42 });
  expect(form.formData.amount).toBe('42');
  expect(form.formErrors.value).toBe(issues);
});

test('Замена элемента сохраняет ошибки соседей, а перестановка очищает ошибки массива.', () => {
  const form = useForm({ items: [1, 2, 3] }, { clearErrorsOnUpdate: true });
  const issues = [
    { path: ['items'], message: 'Array' },
    { path: ['items', 0], message: 'First' },
    { path: ['items', 1], message: 'Second' },
  ];

  form.formErrors.value = issues;
  form.update(['items', 0], 2);
  expect(form.formErrors.value).toEqual([issues[2]]);

  form.reset();
  form.formErrors.value = issues;
  form.formData.items.reverse();
  expect(form.formErrors.value).toEqual([]);
});

test('После set очистка ошибок учитывает новые данные, даже если ошибки сохранены.', () => {
  const form = useForm({ name: 'Анна', age: 20 }, { clearErrorsOnUpdate: true, strict: true });
  const data = form.formData;
  const nameError = { path: [{ key: 'name' }], message: 'Имя занято' };
  const ageError = { path: ['age'], message: 'Укажите возраст' };
  form.formErrors.value = [nameError, ageError];

  form.set({ age: 21, name: 'Вера' }, { clearErrors: false, setAsInitial: true });
  expect(form.formData).toBe(data);
  expect(Object.keys(data)).toEqual(['age', 'name']);
  expect(form.isDirty.value).toBe(false);
  expect(form.formErrors.value).toEqual([nameError, ageError]);

  data.age = 20;
  expect(form.formErrors.value).toEqual([nameError]);
  data.name = 'Анна';
  expect(form.formErrors.value).toEqual([]);
  form.reset();
  expect(data).toEqual({ age: 21, name: 'Вера' });
});

test('Перестановка одинаковых по значению объектов очищает ошибки всего массива.', () => {
  const form = useForm({ items: [{ id: 1 }, { id: 1 }] }, { clearErrorsOnUpdate: true });
  const general = { message: 'Ошибка формы' };
  form.formErrors.value = [general, { path: ['items', 0, 'id'], message: 'Повтор' }];

  form.formData.items.reverse();
  expect(form.isDirty.value).toBe(false);
  expect(form.formErrors.value).toEqual([general]);
});

test.each([
  ['удаление средней строки', rows => rows.splice(1, 1), ['a', 'c']],
  ['перестановка строк', rows => rows.reverse(), ['c', 'b', 'a']],
])('Старые ошибки по индексам не возвращаются после операции «%s».', async (_operation, edit, expectedOrder) => {
  let resolveValidation;
  const schema = makeSchema(() => new Promise(resolve => (resolveValidation = resolve)));
  const { formData, formErrors, validate } = useForm(
    {
      items: [
        { id: 'a', name: '' },
        { id: 'b', name: '' },
        { id: 'c', name: '' },
      ],
      note: '',
    },
    { schema, errorSource: 'schema', clearErrorsOnUpdate: true },
  );
  const noteError = { path: ['note'], message: 'Укажите примечание' };
  const issues = [
    noteError,
    { path: ['items'], message: 'Проверьте строки' },
    { path: ['items', 0, 'name'], message: 'Ошибка строки a' },
    { path: ['items', 1, 'name'], message: 'Ошибка строки b' },
    { path: ['items', { key: 2 }, 'name'], message: 'Ошибка строки c' },
  ];
  formErrors.value = issues;
  const validation = validate();

  edit(formData.items);
  expect(formData.items.map(({ id }) => id)).toEqual(expectedOrder);
  expect(formErrors.value).toEqual([noteError]);

  resolveValidation({ issues });
  expect(await validation).toEqual({ issues });
  expect(formErrors.value).toEqual([noteError]);
});

test('Результат проверки устаревает после правки, замены или сброса данных.', async () => {
  const pending = [];
  const schema = makeSchema(data => new Promise(resolve => pending.push({ data, resolve })));
  const form = useForm(
    { name: '', confirmation: '' },
    { schema, errorSource: 'schema', checkSchemaOnUpdate: true, clearErrorsOnUpdate: true },
  );
  const invalid = { issues: [{ path: ['name'], message: 'Mismatch' }] };
  const valid = { value: { accepted: true } };

  form.formErrors.value = invalid.issues;
  const validation = form.validate();
  form.formData.name = 'A';
  expect(form.formErrors.value).toEqual([]);
  await nextTick();
  expect(pending.map(({ data }) => data.name)).toEqual(['', 'A']);
  expect(form.isValidating.value).toBe(true);
  pending[0].resolve(invalid);
  expect(await validation).toBe(invalid);
  expect(form.isValidating.value).toBe(true);
  expect(form.formErrors.value).toEqual([]);

  pending[1].resolve(invalid);
  await nextTick();
  expect(form.isValidating.value).toBe(false);
  expect(form.formErrors.value).toEqual(invalid.issues);

  form.update('confirmation', 'A');
  await nextTick();
  pending[2].resolve(valid);
  await nextTick();
  expect(form.formErrors.value).toEqual([]);

  for (const replace of [
    () => form.set({ name: 'B', confirmation: 'B' }, { clearErrors: false }),
    () => form.reset(),
  ]) {
    const request = form.validate();
    expect(form.isValidating.value).toBe(true);
    replace();
    expect(form.isValidating.value).toBe(false);
    pending.at(-1).resolve(invalid);
    await request;
    expect(form.formErrors.value).toEqual([]);
  }
});

/** Оборачивает функцию в схему, которую принимает `useForm`. */
function makeSchema(validate) {
  return { '~standard': { version: 1, vendor: 'test', validate } };
}

test('Строгий режим учитывает порядок ключей, а порядок элементов важен в любом режиме.', () => {
  for (const strict of [false, true]) {
    const form = useForm({ rows: [{ fields: { first: 1, second: 2 } }], order: [1, 2] }, { strict });
    form.formData.rows[0].fields = { second: 2, first: 1 };
    expect(form.isDirty.value).toBe(strict);
    form.reset();

    form.formData.order = [2, 1];
    expect(form.isDirty.value).toBe(true);
    form.formData.order = [1, 2];
    expect(form.isDirty.value).toBe(false);
  }
});

test('Форма сравнивает даты по времени, а файлы и Blob по ссылке.', () => {
  const file = new File(['a'], 'a.txt');
  const blob = new Blob(['a']);
  const form = useForm({ date: new Date(10), file, blobs: [blob] });
  form.update('date', new Date(10));
  expect(form.isDirty.value).toBe(false);
  form.update('file', new File(['a'], 'a.txt'));
  expect(form.isDirty.value).toBe(true);
  form.reset();
  form.update(['blobs', 0], new Blob(['a']));
  expect(form.isDirty.value).toBe(true);
  form.reset();
  expect(form.formData.file).toBe(file);
  expect(form.formData.blobs[0]).toBe(blob);
  expect(form.isDirty.value).toBe(false);
});

test('В режиме shallow вложенные массивы можно менять по строке или списку ключей.', () => {
  const form = useForm({ matrix: [[1, 2]] }, { shallow: true });
  form.update('matrix.0.1', 4);
  form.formData.matrix.push([5]);
  form.update(['matrix', 1, 0], 6);
  expect(form.formData.matrix).toEqual([[1, 4], [6]]);
  form.formData.matrix[0].pop();
  expect(() => form.update('matrix.0.1', 8)).toThrow(RangeError);
  expect(() => form.update(['matrix', 0, 0.5], 8)).toThrow(RangeError);
  expect(() => form.update(['matrix', 0, NaN], 8)).toThrow(RangeError);
  expect(form.formData.matrix).toEqual([[1], [6]]);
});

test('Если автоочистка выключена, правки сохраняют все ошибки формы.', () => {
  const form = useForm({ rows: [{ count: 1 }], title: '' });
  const issues = [
    { message: 'Ошибка формы' },
    { path: ['rows'], message: 'Ошибка массива' },
    { path: ['rows', 0, 'count'], message: 'Ошибка строки' },
    { path: ['title'], message: 'Ошибка заголовка' },
  ];
  form.formErrors.value = issues;
  form.formData.title = 'Правка';
  form.update('rows.0.count', 2);
  form.formData.rows.pop();
  form.formData.rows.push({ count: 3 });
  form.update('rows', []);
  expect(form.formErrors.value).toBe(issues);
});

test('Ошибка поля исчезает только при изменении его значения.', () => {
  const form = useForm({ profile: { name: 'Анна', surname: '' } }, { clearErrorsOnUpdate: true });
  const parent = { path: ['profile'], message: 'Ошибка профиля' };
  const name = { path: ['profile', 'name'], message: 'Ошибка имени' };
  const surname = { path: ['profile', 'surname'], message: 'Ошибка фамилии' };
  const issues = [parent, name, surname];
  form.formErrors.value = issues;
  form.update('profile.name', 'Анна');
  expect(form.formErrors.value).toBe(issues);
  form.update('profile.name', 'Мария');
  expect(form.formErrors.value).toEqual([parent, surname]);
});

test('В режиме manual validate возвращает ошибки схемы отдельно от ошибок формы.', async () => {
  const invalid = { issues: [{ path: ['amount'], message: 'Нужно число' }] };
  const form = useForm({ amount: '' }, { schema: makeSchema(() => invalid), errorSource: 'manual' });
  const issues = [{ message: 'Ошибка приложения' }];
  form.formErrors.value = issues;
  expect(await form.validate()).toBe(invalid);
  expect(form.formErrors.value).toBe(issues);
});

test('В режиме schema проверка записывает ошибки в форму и очищает их при успехе.', async () => {
  const issue = { path: ['amount'], message: 'Нужно число' };
  const schema = makeSchema(({ amount }) => (amount ? { value: Number(amount) } : { issues: [issue] }));
  const form = useForm({ amount: '' }, { schema, errorSource: 'schema' });
  const validation = form.validate();
  expect(form.isValidating.value).toBe(false);
  expect(await validation).toEqual({ issues: [issue] });
  expect(form.formErrors.value).toEqual([issue]);
  form.formData.amount = '7';
  await nextTick();
  expect(form.formErrors.value).toEqual([issue]);
  expect(await form.validate()).toEqual({ value: 7 });
  expect(form.formErrors.value).toEqual([]);
});

test('Без схемы validate возвращает копию текущих данных формы.', async () => {
  const form = useForm({ profile: { name: 'Анна' } });
  const result = await form.validate();
  result.value.profile.name = 'Мария';
  expect(form.formData.profile.name).toBe('Анна');
});

test('Синхронные правки запускают одну проверку, а set и reset отменяют отложенную проверку.', async () => {
  const calls = [];
  const schema = makeSchema(data => {
    calls.push(data);
    return { value: data };
  });
  const form = useForm({ name: '', confirmation: '' }, { schema, checkSchemaOnUpdate: true });
  expect(calls).toEqual([]);
  form.formData.name = 'Анна';
  form.update('confirmation', 'Анна');
  await nextTick();
  expect(calls).toEqual([{ name: 'Анна', confirmation: 'Анна' }]);

  form.formData.name = 'Мария';
  form.set({ name: 'Ольга', confirmation: '' });
  await nextTick();
  form.update('name', 'Мария');
  form.reset();
  await nextTick();
  expect(calls.length).toBe(1);
});

test('При параллельных проверках ошибки формы обновляет последний вызов validate.', async () => {
  const pending = [];
  const schema = makeSchema(() => new Promise(resolve => pending.push(resolve)));
  const form = useForm({ name: 'Анна' }, { schema, errorSource: 'schema' });
  expect(form.isValidating.value).toBe(false);
  const first = form.validate();
  const second = form.validate();
  expect(form.isValidating.value).toBe(true);
  const issues = [{ path: ['name'], message: 'Ошибка второй проверки' }];
  pending[1]({ issues });
  await second;
  expect(form.isValidating.value).toBe(false);
  pending[0]({ value: 'Первый результат' });
  expect(await first).toEqual({ value: 'Первый результат' });
  expect(form.formErrors.value).toEqual(issues);
});

test('isValidating сбрасывается после отклонения асинхронной проверки.', async () => {
  const failure = new Error('Проверка недоступна');
  const schema = makeSchema(async () => {
    throw failure;
  });
  const form = useForm({ name: 'Анна' }, { schema });

  const validation = form.validate();
  expect(form.isValidating.value).toBe(true);
  await expect(validation).rejects.toBe(failure);
  expect(form.isValidating.value).toBe(false);
});
