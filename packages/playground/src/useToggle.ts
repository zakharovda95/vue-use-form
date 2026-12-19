import type { StandardSchemaV1 } from '@zakharovda95/vue-use-form';
import { computed, ref, watch } from 'vue';

type ExampleForm<T> = {
  formData: T;
  formErrors: readonly StandardSchemaV1.Issue[];
  set: (data: T) => void;
};

/**
 * Переносит введённые данные и ошибки между двумя конфигурациями одной формы.
 * @example
 * const { enabled, form } = useToggle(normal, strict);
 * enabled.value = true; // form.value указывает на strict с текущими данными.
 */
export function useToggle<T extends object, F extends ExampleForm<T>>(
  off: F & ExampleForm<T>,
  on: F & ExampleForm<T>,
  initial = false,
) {
  const enabled = ref(initial);
  const form = computed(() => (enabled.value ? on : off));
  watch(
    form,
    (next, previous) => {
      next.set(previous.formData);
      next.formErrors = previous.formErrors;
    },
    { flush: 'sync' },
  );
  return { enabled, form };
}
