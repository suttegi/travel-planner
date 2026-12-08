import { ref } from 'vue';
import { autocomplete } from '@/actions/flight';
import type { Location } from '@/types/flight';
import { useDebounce } from './useDebounce';

export const popularCities: Location[] = [
  { code: 'ALA', name: 'Алматы', country: 'Казахстан' },
  { code: 'NQZ', name: 'Астана', country: 'Казахстан' },
  { code: 'CIT', name: 'Шымкент', country: 'Казахстан' },
];

export function useAutocomplete(minLength = 2) {
  const items = ref<Location[]>(popularCities);
  const loading = ref(false);

  const fetchItems = async (query: string) => {
    if (query.length < minLength) {
      items.value = popularCities;
      return;
    }
    loading.value = true;
    try {
      items.value = (await autocomplete(query)).data;
    } catch {
      items.value = [];
    } finally {
      loading.value = false;
    }
  };

  const { debounced } = useDebounce((query: string) => void fetchItems(query.trim()));

  return { items, loading, search: debounced };
}
