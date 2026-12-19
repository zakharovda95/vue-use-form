import { toRaw } from 'vue';

/** Объект данных формы с ключами свойств и значениями произвольных типов. */
export type FormRecord = Record<PropertyKey, unknown>;
/** Последовательность ключей от корня формы до вложенного значения. */
export type Path = readonly PropertyKey[];
/** Соответствие между копиями объектов в снимке и исходными ссылками. */
type Identities = WeakMap<object, object>;

/**
 * Возвращает `true` для обычных объектов и объектов без прототипа.
 *
 * @example
 * isFormRecord({ name: 'Анна' }); // true
 * isFormRecord([]); // false
 */
export function isFormRecord(value: unknown): value is FormRecord {
  if (typeof value !== 'object' || value === null) return false;

  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === null || prototype === Object.prototype;
}

/**
 * Возвращает собственные перечисляемые ключи объекта, включая символы.
 *
 * @example
 * const key = Symbol('id');
 * keys({ name: 'Анна', [key]: 1 }); // ['name', key]
 */
export function keys(value: object): PropertyKey[] {
  return Reflect.ownKeys(value).filter(key => Object.prototype.propertyIsEnumerable.call(value, key));
}

/**
 * Копирует объекты, массивы и даты. Для `File` и `Blob` сохраняет исходные ссылки.
 * Если передан `identities`, запоминает, из каких объектов сделаны копии.
 *
 * @example
 * const data = { items: [1] };
 * clone(data).items === data.items; // false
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

/**
 * Сравнивает даты по времени, а остальные значения по правилам `Object.is`.
 *
 * @example
 * sameValue(new Date(0), new Date(0)); // true
 * sameValue({}, {}); // false
 */
function sameValue(left: unknown, right: unknown): boolean {
  if (left instanceof Date && right instanceof Date) {
    return Object.is(left.getTime(), right.getTime());
  }
  return Object.is(left, right);
}

/**
 * Сравнивает вложенные данные. Порядок элементов массива учитывается всегда,
 * порядок ключей объекта — только при `strict: true`.
 *
 * @example
 * equal({ a: 1, b: 2 }, { b: 2, a: 1 }, false); // true
 * equal({ a: 1, b: 2 }, { b: 2, a: 1 }, true); // false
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

/** Изменение данных, по которому определяется, какие ошибки удалить. */
export interface Change {
  /** Путь к изменённому значению. */
  path: Path;
  /** Указывает, что изменение затрагивает и вложенные пути. */
  descendants?: boolean;
}

/** Снимок данных для поиска изменений между состояниями формы. */
export interface Snapshot {
  /** Копия данных на момент создания снимка. */
  data: unknown;
  /** Исходные ссылки объектов и массивов для распознавания перемещений. */
  identities: Identities;
}

/**
 * Делает копию для автоочистки ошибок и запоминает ссылки, чтобы распознать перестановку в массиве.
 *
 * @example
 * const data = { amount: 1 };
 * const saved = snapshot(data);
 * saved.identities.get(saved.data as object) === data; // true
 */
export function snapshot(data: unknown): Snapshot {
  const identities: Identities = new WeakMap();
  return { data: clone(data, identities), identities };
}

/**
 * Для скопированного объекта возвращает ссылку на оригинал.
 *
 * @example
 * const original = { amount: 1 };
 * const saved = snapshot(original);
 * identity(saved.data, saved.identities) === original; // true
 */
function identity(value: unknown, identities: Identities): unknown {
  return typeof value === 'object' && value !== null ? (identities.get(value) ?? value) : value;
}

/**
 * Сравнивает состав массивов без учёта порядка, включая число повторений.
 *
 * @example
 * sameMembers([1, 1, 2], [2, 1, 1]); // true
 * sameMembers([1, 1, 2], [1, 2, 2]); // false
 */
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
 * Проверяет, сохранились ли ссылка, длина и занятые индексы массива.
 *
 * @example
 * const items = [1, 2];
 * hasSameArrayStructure(items, [1, 3], items, items); // true
 * hasSameArrayStructure(items, [1, 2, 3], items, items); // false
 */
function hasSameArrayStructure(left: unknown[], right: unknown[], leftSource: unknown, rightSource: unknown): boolean {
  if (leftSource !== rightSource || left.length !== right.length) return false;
  for (let index = 0; index < left.length; index++) {
    if (Object.hasOwn(left, index) !== Object.hasOwn(right, index)) return false;
  }
  return true;
}

/**
 * Находит пути, по которым нужно очистить ошибки. При перестановке элементов
 * очищается весь массив. `pendingMoves` хранит порядок до первой записи перестановки.
 *
 * @example
 * findChanges(snapshot({ amount: 1 }), snapshot({ amount: 2 }), new Map());
 * // [{ path: ['amount'], descendants: false }]
 */
export function findChanges(before: Snapshot, after: Snapshot, pendingMoves: Map<object, unknown[]>): Change[] {
  const changes: Change[] = [];

  /**
   * Распознаёт перестановку по исходным ссылкам и сохраняет порядок между записями Vue.
   *
   * @example
   * const items = [1, 2];
   * hasArrayReordered(items, [1, 2], [2, 2]); // false, исходный порядок запомнен
   * hasArrayReordered(items, [2, 2], [2, 1]); // true, перестановка завершена
   */
  function hasArrayReordered(array: object, oldOrder: unknown[], newOrder: unknown[]): boolean {
    const startingOrder = pendingMoves.get(array);
    if (!startingOrder) {
      const oldMembers = new Set(oldOrder);
      const moved = newOrder.some((value, index) => !Object.is(value, oldOrder[index]) && oldMembers.has(value));
      if (!moved) return false;
    }

    const order = startingOrder ?? oldOrder;
    if (!sameMembers(order, newOrder)) {
      pendingMoves.set(array, order);
      return false;
    }

    pendingMoves.delete(array);
    return newOrder.some((value, index) => !Object.is(value, order[index]));
  }

  /**
   * Отмечает весь массив при замене или перестановке. При правке элемента сравнивает значения по индексам.
   *
   * @example
   * compareArrays([1], [1, 2], ['items']);
   * // В changes добавится { path: ['items'], descendants: true }.
   */
  function compareArrays(left: unknown[], right: unknown[], path: Path) {
    const array = identity(right, after.identities) as object;
    if (!hasSameArrayStructure(left, right, identity(left, before.identities), array)) {
      pendingMoves.delete(array);
      changes.push({ path, descendants: true });
      return;
    }

    const oldOrder = left.map(value => identity(value, before.identities));
    const newOrder = right.map(value => identity(value, after.identities));
    if (hasArrayReordered(array, oldOrder, newOrder)) {
      changes.push({ path, descendants: true });
      return;
    }

    const previousCount = changes.length;
    for (let index = 0; index < right.length; index++) {
      visit(left[index], right[index], [...path, index]);
    }
    if (changes.length > previousCount) changes.push({ path });
  }

  /**
   * Сравнивает поля объекта. При замене объекта с изменёнными полями отмечает и путь самого объекта.
   *
   * @example
   * compareRecords({}, { amount: 1 }, []);
   * // В changes добавится { path: ['amount'], descendants: true }.
   */
  function compareRecords(left: FormRecord, right: FormRecord, path: Path) {
    const previousCount = changes.length;
    for (const key of new Set([...keys(left), ...keys(right)])) {
      const childPath = [...path, key];
      if (Object.hasOwn(left, key) && Object.hasOwn(right, key)) {
        visit(left[key], right[key], childPath);
      } else {
        changes.push({ path: childPath, descendants: true });
      }
    }
    if (changes.length > previousCount && path.length && before.identities.get(left) !== after.identities.get(right)) {
      changes.push({ path });
    }
  }

  /**
   * Добавляет изменённое поле или спускается к его полям и элементам.
   *
   * @example
   * visit(1, 2, ['amount']);
   * // В changes добавится { path: ['amount'], descendants: false }.
   */
  function visit(left: unknown, right: unknown, path: Path) {
    if (Array.isArray(left) && Array.isArray(right)) {
      compareArrays(left, right, path);
      return;
    }

    if (isFormRecord(left) && isFormRecord(right)) {
      compareRecords(left, right, path);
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

/**
 * Переносит поля подготовленной копии в реактивный объект с сохранением порядка ключей.
 *
 * @example
 * const data = { name: 'Анна' };
 * replaceFields(data, { age: 21 }); // data содержит только поле age.
 */
export function replaceFields(target: FormRecord, next: FormRecord) {
  const nextKeys = keys(next);
  const currentKeys = keys(target);
  const preserveKeys =
    nextKeys.length === currentKeys.length && nextKeys.every((key, index) => key === currentKeys[index]);

  if (!preserveKeys) {
    for (const key of currentKeys) delete target[key];
  }
  for (const key of nextKeys) target[key] = next[key];
}
