import type { StandardSchemaV1 } from '@standard-schema/spec';

/**
 * Возвращает непустое сообщение первой ошибки. Если сообщения нет, возвращает undefined.
 * @example
 * firstErrorMessage([{ message: 'Укажите город' }]); // 'Укажите город'
 * firstErrorMessage([]); // undefined
 */
export function firstErrorMessage(errors: readonly StandardSchemaV1.Issue[]): string | undefined {
  return errors[0]?.message || undefined;
}
