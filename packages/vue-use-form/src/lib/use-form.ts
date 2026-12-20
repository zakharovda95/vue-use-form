import type { StandardSchemaV1 } from '@standard-schema/spec';
import { computed, reactive, shallowRef, watch } from 'vue';

import { createErrorCleanup } from './error-cleanup.js';
import { resolveField } from './field-path.js';
import type { FormRecord } from './form-data.js';
import { clone, equal, replaceFields } from './form-data.js';
import type { SetOptions, TFormData, UseFormOptions, UseFormReturn } from './types.js';

/**
 * Создаёт реактивную форму. С `shallow: true` обязательны только поля верхнего уровня.
 *
 * @example
 * const form = useForm<{ profile: { name?: string } }>({ profile: {} }, { shallow: true });
 * form.formData.profile; // {}
 */
export function useForm<T extends object, Output = TFormData<T, true>>(
  initial: T & TFormData<T, true>,
  options: UseFormOptions<true, Output> & { shallow: true },
): UseFormReturn<TFormData<T, true>, Output>;
/**
 * Создаёт реактивную форму. Начальные значения нужны для всех полей, в том числе вложенных.
 *
 * @example
 * const form = useForm({ profile: { name: 'Анна' } });
 * form.formData.profile.name; // 'Анна'
 */
export function useForm<T extends object, Output = TFormData<T>>(
  initial: T & TFormData<T>,
  options?: UseFormOptions<false, Output>,
): UseFormReturn<TFormData<T>, Output>;
/**
 * С `shallow: true` и явно заданным типом модели укажите второй тип, чтобы типизировать выход схемы.
 *
 * @example
 * // amountSchema преобразует amount из строки в число.
 * const form = useForm<{ amount: string }>({ amount: '42' }, { shallow: true, schema: amountSchema });
 * await form.validate(); // { value: 42 }, тип value — unknown
 */
export function useForm<T extends object>(
  initial: T & TFormData<T, true>,
  options: UseFormOptions<true> & { shallow: true; schema: StandardSchemaV1 },
): UseFormReturn<TFormData<T, true>, unknown>;
/**
 * При явно заданном типе модели укажите второй тип, чтобы типизировать выход схемы.
 *
 * @example
 * // amountSchema преобразует amount из строки в число.
 * const form = useForm<{ amount: string }>({ amount: '42' }, { schema: amountSchema });
 * await form.validate(); // { value: 42 }, тип value — unknown
 */
export function useForm<T extends object>(
  initial: T & TFormData<T>,
  options: UseFormOptions<false> & { schema: StandardSchemaV1 },
): UseFormReturn<TFormData<T>, unknown>;
/**
 * Хранит отдельно редактируемые данные и копию, к которой возвращает `reset()`.
 *
 * @example
 * const form = useForm({ amount: 1 });
 * form.update('amount', 2);
 * form.reset();
 * form.formData.amount; // 1
 */
export function useForm(initial: object, options: UseFormOptions = {}) {
  const {
    strict = false,
    clearErrorsOnUpdate = false,
    checkSchemaOnUpdate = false,
    errorSource = 'manual',
    schema,
  } = options;

  const original = shallowRef(clone(initial) as FormRecord);
  const formData = reactive(clone(original.value));
  const formErrors = shallowRef<readonly StandardSchemaV1.Issue[]>([]);
  const isDirty = computed(() => !equal(formData, original.value, strict));
  const pendingValidation = shallowRef<number>();
  const isValidating = computed(() => pendingValidation.value !== undefined);

  const cleanup = clearErrorsOnUpdate ? createErrorCleanup(formData, formErrors) : undefined;
  let replacing = false;
  let revision = 0;
  let validation = 0;
  const autoValidate = schema !== undefined && checkSchemaOnUpdate;

  /**
   * Отслеживает ожидание последней асинхронной проверки и записывает её ошибки, если данные не менялись.
   *
   * @example
   * const form = useForm({ amount: 1 });
   * await form.validate(); // { value: { amount: 1 } }
   */
  async function validate() {
    const request = ++validation;
    const version = revision;
    const data = clone(formData);
    try {
      const check = schema?.['~standard'].validate(data);
      if (request === validation && version === revision) {
        pendingValidation.value = check && 'then' in check && typeof check.then === 'function' ? request : undefined;
      }
      const result = check === undefined ? { value: data } : await check;
      if (errorSource === 'schema' && request === validation && version === revision) {
        formErrors.value = result.issues ?? [];
      }
      return result;
    } finally {
      if (request === validation || pendingValidation.value === request) {
        pendingValidation.value = undefined;
      }
    }
  }

  const trackValidation = schema && (autoValidate || errorSource === 'schema');
  if (cleanup || trackValidation) {
    watch(
      formData,
      async (_data, _previousData, onCleanup) => {
        if (replacing) return;
        const version = ++revision;
        cleanup?.clearChangedErrors();
        if (!autoValidate) return;

        let cancelled = false;
        onCleanup(() => {
          cancelled = true;
        });
        // Дожидаемся окончания синхронных записей, включая перестановки в массивах.
        await Promise.resolve();
        if (!cancelled && version === revision) await validate();
      },
      { flush: 'sync' },
    );
  }

  /**
   * Меняет данные внутри того же реактивного объекта, чтобы сохранить связи с `v-model`.
   *
   * @example
   * const form = useForm({ amount: 1 });
   * const data = form.formData;
   * form.set({ amount: 2 });
   * data.amount; // 2
   */
  function set(data: FormRecord, { setAsInitial = false, clearErrors = true }: SetOptions = {}) {
    const next = clone(data);
    const previousValidation = validation;
    revision++;
    replacing = true;
    try {
      replaceFields(formData, next);
      if (setAsInitial) original.value = clone(next);
      if (clearErrors) formErrors.value = [];
    } finally {
      cleanup?.reset();
      replacing = false;
      if (validation === previousValidation) pendingValidation.value = undefined;
    }
  }

  /**
   * Восстанавливает последнюю сохранённую начальную версию и удаляет ошибки.
   *
   * @example
   * const form = useForm({ amount: 1 });
   * form.update('amount', 2);
   * form.reset();
   * form.formData.amount; // 1
   */
  function reset() {
    set(original.value);
  }

  /**
   * Сначала находит поле по всему пути, затем записывает значение.
   *
   * @example
   * const form = useForm({ items: [{ quantity: 1 }] });
   * form.update(['items', 0, 'quantity'], 2);
   * form.formData.items[0].quantity; // 2
   */
  function update(path: string | readonly PropertyKey[], value: unknown) {
    const segments = typeof path === 'string' ? path.split('.') : path;
    const { target, key } = resolveField(formData, original.value, segments);
    Reflect.set(target, key, value);
  }

  return { formData, formErrors, isDirty, isValidating, set, reset, update, validate };
}
