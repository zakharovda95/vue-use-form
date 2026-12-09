import type { StandardSchemaV1 } from '@standard-schema/spec';
import { computed, reactive, shallowRef, watch } from 'vue';

import { resolveField } from './field-path.js';
import type { Change, FormRecord } from './form-data.js';
import { clone, equal, findChanges, keys, snapshot } from './form-data.js';
import type { SetOptions, TFormData, UseFormOptions, UseFormReturn } from './types.js';

/**
 * Возвращает `true`, если ошибку нужно удалить после изменения поля.
 * По умолчанию пути должны совпасть целиком. При `descendants: true` достаточно,
 * чтобы путь ошибки начинался с пути изменения, например при замене всего массива.
 * Ключи `0` и `'0'` считаются одинаковыми. Для ошибки без пути возвращает `false`.
 *
 * @example
 * const issue = { message: 'Укажите количество', path: ['items', 0, 'quantity'] };
 *
 * matchesChange(issue, { path: ['items', '0', 'quantity'] }); // true
 * matchesChange(issue, { path: ['items'] }); // false
 * matchesChange(issue, { path: ['items'], descendants: true }); // true
 */
function matchesChange(issue: StandardSchemaV1.Issue, change: Change) {
  const path = issue.path;
  if (!path?.length || (!change.descendants && path.length !== change.path.length)) return false;
  if (path.length < change.path.length) return false;

  return change.path.every((key, index) => {
    const segment = path[index];
    const issueKey = typeof segment === 'object' ? segment.key : segment;
    if (typeof key === 'symbol' || typeof issueKey === 'symbol') return key === issueKey;
    return String(key) === String(issueKey);
  });
}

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
    errorSource = 'server',
    schema,
  } = options;

  const original = shallowRef(clone(initial) as FormRecord);
  const formData = reactive(clone(original.value));
  const formErrors = shallowRef<readonly StandardSchemaV1.Issue[]>([]);
  const isDirty = computed(() => !equal(formData, original.value, strict));

  let previous = clearErrorsOnUpdate ? snapshot(formData) : undefined;
  const pendingMoves = new Map<object, unknown[]>();
  let replacing = false;
  let revision = 0;
  let validation = 0;
  const autoValidate = schema !== undefined && checkSchemaOnUpdate;

  /**
   * Записывает ошибки схемы только для последней проверки, если данные с тех пор не менялись.
   *
   * @example
   * const form = useForm({ amount: 1 });
   * await form.validate(); // { value: { amount: 1 } }
   */
  async function validate() {
    const request = ++validation;
    const version = revision;
    const data = clone(formData);
    const result = schema ? await schema['~standard'].validate(data) : { value: data };
    if (errorSource === 'schema' && request === validation && version === revision) {
      formErrors.value = result.issues ?? [];
    }
    return result;
  }

  /**
   * Обновляет снимок и удаляет ошибки по путям, затронутым правкой.
   *
   * @example
   * const form = useForm({ amount: 0 }, { clearErrorsOnUpdate: true });
   * form.formErrors.value = [{ message: 'Укажите сумму', path: ['amount'] }];
   * form.update('amount', 1);
   * form.formErrors.value; // []
   */
  function clearChangedErrors() {
    if (!previous) return;

    const current = snapshot(formData);
    const hasPendingMoves = pendingMoves.size > 0;
    const changes = findChanges(previous, current, pendingMoves);
    if (!hasPendingMoves && pendingMoves.size) queueMicrotask(() => pendingMoves.clear());
    previous = current;

    const issues = formErrors.value;
    if (!changes.length || !issues.length) return;
    const remaining = issues.filter(issue => !changes.some(change => matchesChange(issue, change)));
    if (remaining.length < issues.length) formErrors.value = remaining;
  }

  if (clearErrorsOnUpdate || autoValidate || (schema && errorSource === 'schema')) {
    watch(
      formData,
      async (_data, _previousData, onCleanup) => {
        if (replacing) return;
        const version = ++revision;
        clearChangedErrors();
        if (autoValidate) {
          let cancelled = false;
          onCleanup(() => {
            cancelled = true;
          });
          // Validate the final state after synchronous writes, including array mutations.
          await Promise.resolve();
          if (!cancelled && version === revision) await validate();
        }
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
    const nextKeys = keys(next);
    const currentKeys = keys(formData);
    const preserveKeys =
      nextKeys.length === currentKeys.length && nextKeys.every((key, index) => key === currentKeys[index]);

    revision++;
    pendingMoves.clear();
    replacing = true;
    try {
      if (!preserveKeys) {
        for (const key of currentKeys) delete formData[key];
      }
      for (const key of nextKeys) formData[key] = next[key];
      if (setAsInitial) original.value = clone(next);
      if (clearErrors) formErrors.value = [];
    } finally {
      if (previous) previous = snapshot(formData);
      replacing = false;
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

  return { formData, formErrors, isDirty, set, reset, update, validate };
}
