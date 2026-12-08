import { computed, reactive, shallowRef, watch } from 'vue';

import { resolveField } from './field-path.js';
import type { Change, FormRecord } from './form-data.js';
import { clone, equal, findChanges, keys, snapshot } from './form-data.js';
import type { StandardSchemaV1 } from './standard-schema.js';
import type { SetOptions, TFormData, UseFormOptions, UseFormReturn } from './types.js';

/** Сверяет путь ошибки с путём изменения. При замене массива совпадают и пути внутри него. */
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

/** Создаёт реактивную форму. С `shallow: true` обязательны только поля верхнего уровня. */
export function useForm<T extends object, Output = TFormData<T, true>>(
  initial: T & TFormData<T, true>,
  options: UseFormOptions<true, Output> & { shallow: true },
): UseFormReturn<TFormData<T, true>, Output>;
/** Создаёт реактивную форму. Начальные значения нужны для всех полей, в том числе вложенных. */
export function useForm<T extends object, Output = TFormData<T>>(
  initial: T & TFormData<T>,
  options?: UseFormOptions<false, Output>,
): UseFormReturn<TFormData<T>, Output>;
/** С `shallow: true` и явно заданным типом модели укажите второй тип, чтобы типизировать выход схемы. */
export function useForm<T extends object>(
  initial: T & TFormData<T, true>,
  options: UseFormOptions<true> & { shallow: true; schema: StandardSchemaV1 },
): UseFormReturn<TFormData<T, true>, unknown>;
/** При явно заданном типе модели укажите второй тип, чтобы типизировать выход схемы. */
export function useForm<T extends object>(
  initial: T & TFormData<T>,
  options: UseFormOptions<false> & { schema: StandardSchemaV1 },
): UseFormReturn<TFormData<T>, unknown>;
/** Хранит отдельно редактируемые данные и копию, к которой возвращает `reset()`. */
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

  /** Записывает ошибки схемы только для последней проверки, если данные с тех пор не менялись. */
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

  if (clearErrorsOnUpdate || autoValidate || (schema && errorSource === 'schema')) {
    watch(
      formData,
      async (_data, _previousData, onCleanup) => {
        if (replacing) return;
        const version = ++revision;
        if (previous) {
          const current = snapshot(formData);
          const hasPendingMoves = pendingMoves.size > 0;
          const changes = findChanges(previous, current, pendingMoves);
          if (!hasPendingMoves && pendingMoves.size) queueMicrotask(() => pendingMoves.clear());
          previous = current;
          if (changes.length && formErrors.value.length) {
            const remaining = formErrors.value.filter(issue => !changes.some(change => matchesChange(issue, change)));
            if (remaining.length < formErrors.value.length) formErrors.value = remaining;
          }
        }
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

  /** Меняет данные внутри того же реактивного объекта, чтобы сохранить связи с `v-model`. */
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

  /** Восстанавливает последнюю сохранённую начальную версию и удаляет ошибки. */
  function reset() {
    set(original.value);
  }

  /** Сначала находит поле по всему пути, затем записывает значение. */
  function update(path: string | readonly PropertyKey[], value: unknown) {
    const segments = typeof path === 'string' ? path.split('.') : path;
    const { target, key } = resolveField(formData, original.value, segments);
    Reflect.set(target, key, value);
  }

  return { formData, formErrors, isDirty, set, reset, update, validate };
}
