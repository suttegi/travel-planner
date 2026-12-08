<template>
  <a-card :bordered="false" class="brand-card filter-sidebar">
    <a-segmented v-model:value="store.sort" :options="sortOptions" block />

    <a-divider />

    <div class="title">Пересадки</div>
    <div class="muted label">Количество пересадок</div>
    <a-radio-group v-model:value="store.filters.stops" button-style="solid" class="group">
      <a-radio-button v-for="s in stopsOptions" :key="s.value" :value="s.value">
        {{ s.label }}
      </a-radio-button>
    </a-radio-group>

    <template v-if="store.filters.stops !== 0">
      <div class="muted label">Длительность пересадки</div>
      <a-radio-group v-model:value="store.filters.stopsDuration" button-style="solid" class="group">
        <a-radio-button v-for="h in [3, 6, 12, 24]" :key="h" :value="h"
          >до {{ h }} ч</a-radio-button
        >
      </a-radio-group>
    </template>

    <a-divider />

    <div class="title">Время вылета и прилёта</div>
    <div v-for="r in timeRanges" :key="r.key" class="range">
      <a-flex justify="space-between">
        <span>{{ r.label }}</span>
        <span class="caption muted">
          {{ formatHour(store.filters[r.key].min) }} – {{ formatHour(store.filters[r.key].max) }}
        </span>
      </a-flex>
      <a-slider
        range
        :min="0"
        :max="24"
        :tip-formatter="formatHour"
        :value="[store.filters[r.key].min, store.filters[r.key].max]"
        @change="(v: number | [number, number]) => Array.isArray(v) && setRange(r.key, v)"
      />
      <a-flex gap="4">
        <a-button
          v-for="p in dayParts"
          :key="p.label"
          size="small"
          class="time-btn"
          @click="setRange(r.key, [p.min, p.max])"
        >
          {{ p.label }}
        </a-button>
      </a-flex>
    </div>

    <a-divider />

    <a-collapse :default-active-key="['airlines']" ghost>
      <a-collapse-panel key="airlines" header="Авиакомпании" class="title">
        <a-checkbox-group
          v-model:value="store.filters.airlines"
          :options="airlines"
          class="airlines"
        />
      </a-collapse-panel>
    </a-collapse>

    <a-flex justify="center">
      <a-button type="link" @click="store.resetFilters()">Сбросить все фильтры</a-button>
    </a-flex>
  </a-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useFlightStore } from '@/stores/flight';
import type { Filters, SortType } from '@/types/flight';

defineProps<{ airlines: string[] }>();

type TimeKey = 'time1' | 'time2' | 'time3' | 'time4';

const store = useFlightStore();

const sortOptions: { label: string; value: SortType }[] = [
  { label: 'Дешевле', value: 'cheaper' },
  { label: 'Раньше', value: 'earlier' },
  { label: 'Быстрее', value: 'faster' },
];

const stopsOptions: { label: string; value: Filters['stops'] }[] = [
  { label: 'Без пересадок', value: 0 },
  { label: 'Не более 1', value: 1 },
  { label: 'Все рейсы', value: 'all' },
];

const dayParts = [
  { label: 'Утро', min: 6, max: 12 },
  { label: 'День', min: 12, max: 18 },
  { label: 'Вечер', min: 18, max: 24 },
];

const from = computed(() => store.searchForm.from.name ?? '...');
const to = computed(() => store.searchForm.to.name ?? '...');

const timeRanges = computed(() => {
  const ranges: { key: TimeKey; label: string }[] = [
    { key: 'time1', label: `Вылет из ${from.value}` },
    { key: 'time2', label: `Прилёт в ${to.value}` },
  ];
  if (store.searchForm.isRoundTrip) {
    ranges.push(
      { key: 'time3', label: `Вылет из ${to.value}` },
      { key: 'time4', label: `Прилёт в ${from.value}` },
    );
  }
  return ranges;
});

const setRange = (key: TimeKey, [min, max]: [number, number]) => {
  store.filters[key] = { min, max };
};

const formatHour = (h?: number) => (h === 24 ? '23:59' : `${String(h ?? 0).padStart(2, '0')}:00`);
</script>

<style lang="scss" scoped>
.filter-sidebar {
  font-size: 14px;
}

.title,
:deep(.title .ant-collapse-header) {
  margin-bottom: 12px;
  padding-left: 0 !important;
  font-size: 16px;
  font-weight: 700;
}

.label {
  margin-bottom: 8px;
}

.group {
  margin-bottom: 16px;
}

.range {
  margin-bottom: 20px;
}

.time-btn {
  flex: 1;
  color: var(--gray-text);
}

.airlines {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
</style>
