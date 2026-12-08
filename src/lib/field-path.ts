import type { FormRecord, Path } from './form-data.js';
import { isFormRecord } from './form-data.js';

/**
 * Возвращает объект или массив, в который нужно записать значение, и ключ для записи.
 * Ключи объектов сверяет с исходными данными, индексы — с текущими массивами.
 *
 * @throws {RangeError} Если путь пуст или недопустим.
 */
export function resolveField(data: FormRecord, initial: FormRecord, path: Path) {
  let current: unknown = data;
  let original: unknown = initial;

  for (const [position, segment] of path.entries()) {
    const last = position === path.length - 1;
    if (Array.isArray(current)) {
      const index = typeof segment === 'symbol' ? NaN : Number(segment);
      if (
        !Number.isInteger(index) ||
        index < 0 ||
        String(index) !== String(segment) ||
        index >= current.length ||
        !Object.hasOwn(current, index)
      ) {
        break;
      }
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
