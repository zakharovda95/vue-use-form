import type { StandardSchemaV1 } from '@standard-schema/spec';
import type { Ref } from 'vue';

import type { Change, FormRecord } from './form-data.js';
import { findChanges, snapshot } from './form-data.js';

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
 * Отслеживает правки формы для выборочной очистки ошибок.
 *
 * @example
 * const cleanup = createErrorCleanup(data, errors);
 * data.name = 'Анна';
 * cleanup.clearChangedErrors(); // Удаляет ошибки изменённого имени.
 */
export function createErrorCleanup(formData: FormRecord, formErrors: Ref<readonly StandardSchemaV1.Issue[]>) {
  let previous = snapshot(formData);
  const pendingMoves = new Map<object, unknown[]>();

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

  /**
   * Начинает отслеживание с текущих данных после их полной замены.
   *
   * @example
   * cleanup.reset(); // Сохраняет снимок без очистки ошибок.
   */
  function reset() {
    pendingMoves.clear();
    previous = snapshot(formData);
  }

  return { clearChangedErrors, reset };
}
