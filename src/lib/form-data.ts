import { toRaw } from 'vue';

export type FormRecord = Record<PropertyKey, unknown>;
export type Path = readonly PropertyKey[];
type Identities = WeakMap<object, object>;

/** Принимает обычные объекты и объекты без прототипа. */
export function isFormRecord(value: unknown): value is FormRecord {
  if (typeof value !== 'object' || value === null) return false;

  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === null || prototype === Object.prototype;
}

/** Возвращает собственные перечисляемые ключи объекта, включая символы. */
export function keys(value: object): PropertyKey[] {
  return Reflect.ownKeys(value).filter(key => Object.prototype.propertyIsEnumerable.call(value, key));
}

/**
 * Копирует объекты, массивы и даты. Для `File` и `Blob` сохраняет исходные ссылки.
 * Если передан `identities`, запоминает, из каких объектов сделаны копии.
 */
export function clone<T>(value: T, identities?: Identities): T {
  if (value instanceof Date) {
    const copy = new Date(value.getTime());
    identities?.set(copy, value);
    return copy as T;
  }

  if (Array.isArray(value)) {
    const copy: unknown[] = new Array<unknown>(value.length);
    identities?.set(copy, toRaw(value));
    for (let index = 0; index < value.length; index++) {
      if (Object.hasOwn(value, index)) copy[index] = clone(value[index], identities);
    }
    return copy as T;
  }

  if (isFormRecord(value)) {
    const copy: FormRecord = Object.create(Object.getPrototypeOf(value));
    identities?.set(copy, toRaw(value));
    for (const key of keys(value)) {
      Object.defineProperty(copy, key, {
        value: clone(value[key], identities),
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
    return copy as T;
  }

  return value;
}

/** Сравнивает даты по времени, а остальные значения по правилам `Object.is`. */
function sameValue(left: unknown, right: unknown): boolean {
  if (left instanceof Date && right instanceof Date) {
    return Object.is(left.getTime(), right.getTime());
  }
  return Object.is(left, right);
}

/**
 * Сравнивает вложенные данные. Порядок элементов массива учитывается всегда,
 * порядок ключей объекта — только при `strict: true`.
 */
export function equal(left: unknown, right: unknown, strict: boolean): boolean {
  if (sameValue(left, right)) return true;

  if (Array.isArray(left) && Array.isArray(right)) {
    if (left.length !== right.length) return false;
    for (let index = 0; index < left.length; index++) {
      const leftValue: unknown = left[index];
      if (Object.hasOwn(left, index) !== Object.hasOwn(right, index) || !equal(leftValue, right[index], strict)) {
        return false;
      }
    }
    return true;
  }

  if (!isFormRecord(left) || !isFormRecord(right)) return false;
  const leftKeys = keys(left);
  const rightKeys = keys(right);
  return (
    leftKeys.length === rightKeys.length &&
    leftKeys.every(
      (key, index) =>
        (!strict || key === rightKeys[index]) &&
        Object.prototype.propertyIsEnumerable.call(right, key) &&
        equal(left[key], right[key], strict),
    )
  );
}

export interface Change {
  path: Path;
  descendants?: boolean;
}

export interface Snapshot {
  data: unknown;
  identities: Identities;
}

/** Делает копию для автоочистки ошибок и запоминает ссылки, чтобы распознать перестановку в массиве. */
export function snapshot(data: unknown): Snapshot {
  const identities: Identities = new WeakMap();
  return { data: clone(data, identities), identities };
}

/** Для скопированного объекта возвращает ссылку на оригинал. */
function identity(value: unknown, identities: Identities): unknown {
  return typeof value === 'object' && value !== null ? (identities.get(value) ?? value) : value;
}

/** Сравнивает состав массивов без учёта порядка, включая число повторений. */
function sameMembers(before: unknown[], after: unknown[]): boolean {
  const counts = new Map<unknown, number>();
  for (const value of before) counts.set(value, (counts.get(value) ?? 0) + 1);
  for (const value of after) {
    const count = counts.get(value);
    if (count === undefined) return false;
    if (count === 1) counts.delete(value);
    else counts.set(value, count - 1);
  }
  return counts.size === 0;
}

/**
 * Находит пути, по которым нужно очистить ошибки. При перестановке элементов
 * очищается весь массив. `pendingMoves` хранит порядок до первой записи перестановки.
 */
export function findChanges(before: Snapshot, after: Snapshot, pendingMoves: Map<object, unknown[]>): Change[] {
  const changes: Change[] = [];

  /** Добавляет изменённое поле или спускается к его полям и элементам. */
  function visit(left: unknown, right: unknown, path: Path) {
    if (Array.isArray(left) && Array.isArray(right)) {
      const array = identity(right, after.identities) as object;
      if (left.length !== right.length || identity(left, before.identities) !== array) {
        pendingMoves.delete(array);
        changes.push({ path, descendants: true });
        return;
      }

      for (let index = 0; index < left.length; index++) {
        if (Object.hasOwn(left, index) !== Object.hasOwn(right, index)) {
          pendingMoves.delete(array);
          changes.push({ path, descendants: true });
          return;
        }
      }

      const oldOrder = left.map(value => identity(value, before.identities));
      const newOrder = right.map(value => identity(value, after.identities));
      const oldMembers = new Set(oldOrder);
      const startingOrder = pendingMoves.get(array);
      if (
        startingOrder ||
        newOrder.some((value, index) => !Object.is(value, oldOrder[index]) && oldMembers.has(value))
      ) {
        // Vue can report separate writes for each index during reverse() or sort().
        const order = startingOrder ?? oldOrder;
        if (sameMembers(order, newOrder)) {
          pendingMoves.delete(array);
          if (newOrder.some((value, index) => !Object.is(value, order[index]))) {
            changes.push({ path, descendants: true });
            return;
          }
        } else {
          pendingMoves.set(array, order);
        }
      }

      const previousCount = changes.length;
      for (let index = 0; index < right.length; index++) {
        visit(left[index], right[index], [...path, index]);
      }
      if (changes.length > previousCount) changes.push({ path });
      return;
    }

    if (isFormRecord(left) && isFormRecord(right)) {
      const previousCount = changes.length;
      for (const key of new Set([...keys(left), ...keys(right)])) {
        const childPath = [...path, key];
        if (Object.hasOwn(left, key) && Object.hasOwn(right, key)) {
          visit(left[key], right[key], childPath);
        } else {
          changes.push({ path: childPath, descendants: true });
        }
      }
      if (
        changes.length > previousCount &&
        path.length &&
        before.identities.get(left) !== after.identities.get(right)
      ) {
        changes.push({ path });
      }
      return;
    }

    if (!sameValue(left, right)) {
      changes.push({
        path,
        descendants: Array.isArray(left) || Array.isArray(right) || isFormRecord(left),
      });
    }
  }

  visit(before.data, after.data, []);
  return changes;
}
