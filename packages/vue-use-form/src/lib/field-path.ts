import type { FormRecord, Path } from './form-data.js';
import { isFormRecord } from './form-data.js';

/**
 * Возвращает индекс существующего элемента массива по сегменту пути.
 *
 * @example
 * getArrayIndex(['Анна'], '0'); // 0
 * getArrayIndex(['Анна'], '1'); // undefined
 */
function getArrayIndex(array: unknown[], segment: PropertyKey): number | undefined {
  if (typeof segment === 'symbol') return undefined;
  const index = Number(segment);
  if (!Number.isInteger(index) || index < 0 || String(index) !== String(segment)) return undefined;
  if (index >= array.length || !Object.hasOwn(array, index)) return undefined;
  return index;
}

/**
 * Возвращает объект или массив, в который нужно записать значение, и ключ для записи.
 * Ключи объектов сверяет с исходными данными, индексы — с текущими массивами.
 * Если исходное значение — `null` или `undefined`, сверяет вложенные ключи с текущим объектом.
 *
 * @throws {RangeError} Если путь пуст или недопустим.
 *
 * @example
 * const data = { items: [{ quantity: 1 }] };
 * resolveField(data, data, ['items', 0, 'quantity']);
 * // { target: data.items[0], key: 'quantity' }
 */
export function resolveField(data: FormRecord, initial: FormRecord, path: Path) {
  let current: unknown = data;
  let original: unknown = initial;

  for (const [position, segment] of path.entries()) {
    original ??= current;
    const last = position === path.length - 1;
    if (Array.isArray(current)) {
      const index = getArrayIndex(current, segment);
      if (index === undefined) break;
      if (last) return { target: current as unknown[], key: index };
      const item: unknown = current[index];
      original = Array.isArray(original) && Object.hasOwn(original, index) ? original[index] : item;
      current = item;
    } else if (isFormRecord(current) && isFormRecord(original) && Object.hasOwn(original, segment)) {
      if (!Object.hasOwn(current, segment)) break;
      if (last) return { target: current, key: segment };
      current = current[segment];
      original = original[segment];
    } else {
      break;
    }
  }

  throw new RangeError(`Invalid form field path: ${path.map(String).join('.')}`);
}
