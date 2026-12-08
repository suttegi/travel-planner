import { computed } from 'vue';
import type { Dayjs } from 'dayjs';
import { getCalendarPrices } from '@/actions/flight';
import { useAsync } from './useAsync';

export function useCalendarPrices(cheapShare = 0.2) {
  const {
    data: prices,
    loading,
    execute,
  } = useAsync(async (from: string, to: string) => (await getCalendarPrices(from, to)).data, {});

  const cheapDates = computed(() => {
    const sorted = Object.entries(prices.value).sort(([, a], [, b]) => a - b);
    return new Set(sorted.slice(0, Math.ceil(sorted.length * cheapShare)).map(([day]) => day));
  });

  const isCheap = (day: Dayjs) => cheapDates.value.has(day.format('YYYY-MM-DD'));

  return { loading, load: execute, isCheap };
}
