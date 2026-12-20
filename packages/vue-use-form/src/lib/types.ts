import type { StandardSchemaV1 } from '@standard-schema/spec';
import type { ComputedRef, Ref } from 'vue';

/** Значения, которые форма обрабатывает целиком. */
type Atomic = Date | Blob;

/** Рекурсивно делает поля обязательными и изменяемыми, сохраняя допустимые значения. */
type DeepFormData<T> = T extends Atomic ? T : T extends object ? { -readonly [K in keyof T]-?: DeepFormData<T[K]> } : T;

/**
 * Данные формы с обязательными изменяемыми полями. Сохраняет объявленные `null` и `undefined`.
 *
 * @typeParam T - Исходная модель формы.
 * @typeParam Shallow - При `true` преобразует только поля верхнего уровня.
 */
export type TFormData<T, Shallow extends boolean = false> = Shallow extends true
  ? { -readonly [K in keyof T]-?: T[K] }
  : DeepFormData<T>;

/** Определяет тип значения по одному сегменту пути в объекте или массиве. */
type ValueAtKey<T, K extends PropertyKey> = T extends Atomic
  ? never
  : T extends readonly (infer Item)[]
    ? K extends number
      ? number extends K
        ? Item
        : ValueAtKey<T, `${K}`>
      : K extends `${bigint}`
        ? K extends `-${string}`
          ? never
          : K extends keyof T
            ? T[K]
            : number extends T['length']
              ? Item
              : never
        : never
    : T extends object
      ? K extends keyof T
        ? T[K]
        : K extends `${infer Index extends number}`
          ? Index extends keyof T
            ? T[Index]
            : never
          : K extends number
            ? `${K}` extends keyof T
              ? T[`${K}`]
              : never
            : never
      : never;

/** Определяет тип значения по пути из последовательности ключей. */
type TupleValue<T, P extends readonly PropertyKey[]> = P extends readonly [
  infer Key extends PropertyKey,
  ...infer Rest extends readonly PropertyKey[],
]
  ? Rest extends []
    ? ValueAtKey<T, Key>
    : TupleValue<ValueAtKey<T, Key>, Rest>
  : never;

/** Определяет тип значения по строковому пути с точками. */
type DotValue<T, P extends string> = P extends `${infer Key}.${infer Rest}`
  ? DotValue<ValueAtKey<T, Key>, Rest>
  : ValueAtKey<T, P>;

/** Определяет тип значения для обоих форматов пути, которые принимает `update()`. */
type PathValue<T, P> = P extends string ? DotValue<T, P> : P extends readonly PropertyKey[] ? TupleValue<T, P> : never;

/**
 * Настройки формы и связанной с ней валидации.
 *
 * @typeParam Shallow - Режим типизации данных формы.
 * @typeParam Output - Тип значения при успешной проверке по схеме.
 */
export interface UseFormOptions<Shallow extends boolean = boolean, Output = unknown> {
  /** Применяет требования к начальным значениям только к полям верхнего уровня. По умолчанию `false`. */
  shallow?: Shallow;
  /** Учитывает порядок ключей объектов при вычислении `isDirty`. По умолчанию `false`. */
  strict?: boolean;
  /** Удаляет ошибки полей при изменении их значений. По умолчанию `false`. */
  clearErrorsOnUpdate?: boolean;
  /** Запускает проверку по заданной схеме после редактирования данных. По умолчанию `false`. */
  checkSchemaOnUpdate?: boolean;
  /** При `'schema'` валидация обновляет `formErrors`. По умолчанию `'manual'`, и список заполняет приложение. */
  errorSource?: 'manual' | 'schema';
  /** Схема Standard Schema для проверки данных формы. */
  schema?: StandardSchemaV1<unknown, Output>;
}

/** Настройки замены данных через `set()`. */
export interface SetOptions {
  /** Сохраняет новые данные как исходные для `reset()` и `isDirty`. По умолчанию `false`. */
  setAsInitial?: boolean;
  /** Очищает список ошибок при замене данных. По умолчанию `true`. */
  clearErrors?: boolean;
}

/**
 * Реактивное состояние формы и методы для работы с ним.
 *
 * @typeParam Data - Тип редактируемых данных формы.
 * @typeParam Output - Тип значения при успешной валидации.
 */
export interface UseFormReturn<Data, Output = Data> {
  /** Текущие реактивные данные формы. */
  formData: Data;
  /** Реактивный список ошибок в формате Standard Schema. */
  formErrors: Ref<readonly StandardSchemaV1.Issue[]>;
  /** Показывает, отличаются ли текущие данные от сохранённых исходных. */
  isDirty: ComputedRef<boolean>;
  /** Показывает, ожидает ли форма результат последней асинхронной проверки схемы. */
  isValidating: ComputedRef<boolean>;
  /**
   * Заменяет все данные формы. Передайте `setAsInitial: true`, чтобы `reset()`
   * возвращал форму к новым данным, а `isDirty` сравнивал с ними.
   * Чтобы сохранить ошибки, передайте `clearErrors: false`.
   *
   * @example
   * const form = useForm({ amount: 1 });
   * form.set({ amount: 2 }, { setAsInitial: true });
   * form.formData.amount; // 2
   * form.isDirty.value; // false
   */
  set(data: Data, options?: SetOptions): void;
  /**
   * Возвращает начальные значения и удаляет все ошибки формы.
   *
   * @example
   * const form = useForm({ amount: 1 });
   * form.update('amount', 2);
   * form.reset();
   * form.formData.amount; // 1
   */
  reset(): void;
  /**
   * Меняет одно поле по пути, например `'items.0.quantity'` или `['items', 0, 'quantity']`.
   * Путь может указывать только на существующий элемент массива.
   *
   * @throws {RangeError} Если путь недопустим. Данные и ошибки сохраняются.
   *
   * @example
   * const form = useForm({ items: [{ quantity: 1 }] });
   * form.update('items.0.quantity', 2);
   * form.formData.items[0].quantity; // 2
   */
  update<const P extends string | readonly PropertyKey[]>(path: P, value: PathValue<Data, NoInfer<P>>): void;
  /**
   * Передаёт копию данных в схему и возвращает `{ value }` или `{ issues }`.
   * Без схемы возвращает копию данных в `value`.
   * При `errorSource: 'schema'` записывает актуальные ошибки в `formErrors` и очищает их при успехе.
   *
   * @example
   * const form = useForm({ amount: 1 });
   * await form.validate(); // { value: { amount: 1 } }
   */
  validate(): Promise<StandardSchemaV1.Result<Output>>;
}
