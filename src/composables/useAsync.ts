import { ref, shallowRef } from 'vue';
import { getErrorMessage } from '@/actions/api';

export function useAsync<T, Args extends unknown[] = []>(
  fn: (...args: Args) => Promise<T>,
  initial: T,
) {
  const data = shallowRef<T>(initial);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const execute = async (...args: Args) => {
    loading.value = true;
    error.value = null;
    try {
      data.value = await fn(...args);
      return true;
    } catch (e) {
      error.value = getErrorMessage(e);
      return false;
    } finally {
      loading.value = false;
    }
  };

  return { data, loading, error, execute };
}
