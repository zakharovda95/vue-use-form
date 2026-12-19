import type { StandardSchemaV1 } from '@standard-schema/spec';

/**
 * Возвращает сообщение первой ошибки или пустую строку, если ошибок нет.
 * @example
 * firstErrorMessage([{ message: 'Укажите город' }]); // 'Укажите город'
 * firstErrorMessage([]); // ''
 */
export function firstErrorMessage(errors: readonly StandardSchemaV1.Issue[]): string {
  return errors[0]?.message ?? '';
}
