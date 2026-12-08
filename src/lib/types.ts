import type { ComputedRef, Ref } from 'vue';

import type { StandardSchemaV1 } from './standard-schema.js';

type Atomic = Date | Blob;

type DeepFormData<T> = T extends Atomic
  ? T
  : T extends object
    ? { -readonly [K in keyof T]-?: DeepFormData<NonNullable<T[K]>> }
    : T;

export type TFormData<T, Shallow extends boolean = false> = Shallow extends true
  ? { -readonly [K in keyof T]-?: NonNullable<T[K]> }
  : DeepFormData<T>;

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

type TupleValue<T, P extends readonly PropertyKey[]> = P extends readonly [
  infer Key extends PropertyKey,
  ...infer Rest extends readonly PropertyKey[],
]
  ? Rest extends []
    ? ValueAtKey<T, Key>
    : TupleValue<ValueAtKey<T, Key>, Rest>
  : never;

type DotValue<T, P extends string> = P extends `${infer Key}.${infer Rest}`
  ? DotValue<ValueAtKey<T, Key>, Rest>
  : ValueAtKey<T, P>;

type PathValue<T, P> = P extends string ? DotValue<T, P> : P extends readonly PropertyKey[] ? TupleValue<T, P> : never;

export interface UseFormOptions<Shallow extends boolean = boolean, Output = unknown> {
  shallow?: Shallow;
  strict?: boolean;
  clearErrorsOnUpdate?: boolean;
  checkSchemaOnUpdate?: boolean;
  errorSource?: 'server' | 'schema';
  schema?: StandardSchemaV1<unknown, Output>;
}

export interface SetOptions {
  setAsInitial?: boolean;
  clearErrors?: boolean;
}

export interface UseFormReturn<Data, Output = Data> {
  formData: Data;
  formErrors: Ref<readonly StandardSchemaV1.Issue[]>;
  isDirty: ComputedRef<boolean>;
  /**
   * Заменяет все данные формы. Передайте `setAsInitial: true`, чтобы `reset()`
   * возвращал форму к новым данным, а `isDirty` сравнивал с ними.
   * Чтобы сохранить ошибки, передайте `clearErrors: false`.
   */
  set(data: Data, options?: SetOptions): void;
  /** Возвращает начальные значения и удаляет все ошибки формы. */
  reset(): void;
  /**
   * Меняет одно поле по пути, например `'items.0.quantity'` или `['items', 0, 'quantity']`.
   * Путь может указывать только на существующий элемент массива.
   *
   * @throws {RangeError} Если путь недопустим. Данные и ошибки сохраняются.
   */
  update<const P extends string | readonly PropertyKey[]>(path: P, value: PathValue<Data, NoInfer<P>>): void;
  /**
   * Передаёт копию данных в схему и возвращает `{ value }` или `{ issues }`.
   * Без схемы возвращает копию данных в `value`.
   * При `errorSource: 'schema'` записывает актуальные ошибки в `formErrors` и очищает их при успехе.
   */
  validate(): Promise<StandardSchemaV1.Result<Output>>;
}
