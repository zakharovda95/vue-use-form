// Проверяем, что TypeScript принимает правильные вызовы библиотеки и отклоняет ошибочные.
// npm test проверяет типы в этом файле без запуска кода.

import type { StandardSchemaV1, TFormData } from '@zakharovda95/vue-use-form';
import { useForm } from '@zakharovda95/vue-use-form';

type Model = {
  profile?: { name?: string | null } | null;
  items?: ({ quantity?: number | null } | null)[];
  matrix?: number[][];
  created?: Date | null;
  note?: string | undefined;
  attachments?: readonly File[];
};

const initial: TFormData<Model> = {
  profile: { name: '' },
  items: [{ quantity: 1 }],
  matrix: [[2]],
  created: new Date(),
  note: undefined,
  attachments: [],
};

const form = useForm<Model>(initial);
form.update('profile.name', 'Alice');
form.update('items.0.quantity', 2);
form.update(['items', Number('0'), 'quantity'], 3);
form.update(['matrix', 0, 0], 4);
form.update('created', new Date());
form.update('created', null);
form.update('note', undefined);
form.formErrors.value = [{ message: 'Required', path: ['items', { key: 0 }, 'quantity'] }];

// @ts-expect-error Количество должно быть числом.
form.update('items.0.quantity', '2');
// @ts-expect-error Все сегменты пути должны существовать.
form.update(['items', 0, 'missing'], 2);
// @ts-expect-error Вложенный путь не может перескочить через индекс массива.
form.update('items.quantity', 2);
// @ts-expect-error Индекс массива не может быть отрицательным.
form.update('items.-1.quantity', 2);
// @ts-expect-error Значение во вложенном массиве должно быть числом.
form.update(['matrix', 0, 0], '4');
// @ts-expect-error Путь может указывать только на дату целиком.
form.update('created.setTime', () => 0);
// @ts-expect-error Путь не раскрывает свойства файла.
form.update('attachments.0.name', 'photo.png');
// @ts-expect-error В глубоком режиме вложенное имя обязательно.
useForm<Model>({ ...initial, profile: {} });

const shallow = useForm<Model>({ ...initial, profile: {} }, { shallow: true });
shallow.update('profile.name', null);
// @ts-expect-error В режиме shallow поля верхнего уровня обязательны.
useForm<Model>({ profile: null, items: [], matrix: [], created: null, attachments: [] }, { shallow: true });

const empty = useForm<{ profile?: { name?: string | undefined } | null; note: string | undefined }>({
  profile: null,
  note: undefined,
});
empty.formData.profile = { name: undefined };
empty.formData.profile.name = 'Анна';
empty.formData.note = 'Текст';
// @ts-expect-error Для поля с типом undefined ключ всё равно обязателен.
useForm<{ note: string | undefined }>({});
// @ts-expect-error Вложенный ключ с типом undefined тоже обязателен.
useForm<{ profile?: { name?: string | undefined } | null }>({ profile: {} });

const shallowEmpty = useForm<Model>({ ...initial, profile: null, created: null }, { shallow: true });
shallowEmpty.formData.note = 'Текст';
shallowEmpty.update('note', undefined);
const inferred = useForm({ items: [{ sku: '' }] });
inferred.formData.items.push({ sku: 'A' });
inferred.update('items.0.sku', 'B');
// @ts-expect-error Тип значения проверяется и при выводе типа элемента.
inferred.update('items.0.sku', 10);

const inferredShallow = useForm({ profile: { name: null as string | null } }, { shallow: true });
inferredShallow.update('profile.name', null);

const schema: StandardSchemaV1<{ text: string }, number> = {
  '~standard': {
    version: 1,
    vendor: 'test',
    validate: data => ({ value: Number((data as { text: string }).text) }),
  },
};

const parsed = await useForm({ text: '42' }, { schema }).validate();
if (!parsed.issues) {
  parsed.value.toFixed();
}

type TextModel = { text?: string | null };
useForm<TextModel>({ text: '42' }, { schema });
const typedResult = await useForm<TextModel, number>({ text: '42' }, { schema }).validate();
if (!typedResult.issues) {
  typedResult.value.toFixed();
}
