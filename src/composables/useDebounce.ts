import { onBeforeUnmount } from 'vue';

export function useDebounce<Args extends unknown[]>(fn: (...args: Args) => void, delay = 300) {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const cancel = () => clearTimeout(timer);

  const debounced = (...args: Args) => {
    cancel();
    timer = setTimeout(() => fn(...args), delay);
  };

  onBeforeUnmount(cancel);

  return { debounced, cancel };
}
