<template>
  <a-flex align="center" gap="small" class="search-form">
    <autocomplete-input v-model="store.searchForm.from" type="from" class="field" />
    <a-button type="text" shape="circle" @click="store.reverseRoutes()">
      <template #icon><swap-outlined class="brand" /></template>
    </a-button>
    <autocomplete-input v-model="store.searchForm.to" type="to" class="field" />

    <a-range-picker
      v-if="store.searchForm.isRoundTrip"
      v-model:value="rangeDates"
      size="large"
      class="dates"
      value-format="YYYY-MM-DD"
      format="D MMM, dd"
      :placeholder="['Туда', 'Обратно']"
      :disabled-date="isPast"
      @open-change="onOpen"
    >
      <template #renderExtraFooter>
        <a-checkbox v-model:checked="oneWay">Обратный билет не нужен</a-checkbox>
      </template>
      <template #dateRender="{ current }">
        <div class="ant-picker-cell-inner" :class="{ cheap: isCheap(current) }">
          {{ current.date() }}
        </div>
      </template>
    </a-range-picker>
    <a-date-picker
      v-else
      v-model:value="oneWayDate"
      size="large"
      class="dates"
      value-format="YYYY-MM-DD"
      format="D MMM, dd"
      placeholder="Туда"
      :disabled-date="isPast"
      @open-change="onOpen"
    >
      <template #renderExtraFooter>
        <a-checkbox v-model:checked="oneWay">Обратный билет не нужен</a-checkbox>
      </template>
      <template #dateRender="{ current }">
        <div class="ant-picker-cell-inner" :class="{ cheap: isCheap(current) }">
          {{ current.date() }}
        </div>
      </template>
    </a-date-picker>

    <a-popover trigger="click" placement="bottomRight">
      <a-input readonly size="large" class="field passengers" :value="passengersLabel">
        <template #prefix>
          <img src="@/assets/icons/search-passengers.svg" alt="" width="20" height="20" />
        </template>
        <template #suffix><down-outlined class="brand" /></template>
      </a-input>

      <template #content>
        <div class="popup">
          <div class="popup-title">Пассажиры</div>
          <a-flex
            v-for="row in passengerRows"
            :key="row.key"
            justify="space-between"
            align="center"
            class="passenger-row"
          >
            <div>
              <div class="row-title">{{ row.title }}</div>
              <div class="caption muted">{{ row.subtitle }}</div>
            </div>
            <a-space :size="12">
              <a-button shape="circle" @click="store.decrementPassenger(row.key)">
                <template #icon><minus-outlined /></template>
              </a-button>
              <span class="row-title">{{ store.searchForm.passengers[row.key] }}</span>
              <a-button type="primary" shape="circle" @click="store.incrementPassenger(row.key)">
                <template #icon><plus-outlined /></template>
              </a-button>
            </a-space>
          </a-flex>

          <div class="row-title">Класс обслуживания</div>
          <a-radio-group v-model:value="store.searchForm.cabin" :options="cabinOptions" />
        </div>
      </template>
    </a-popover>

    <a-button
      type="primary"
      size="large"
      class="search-btn"
      :loading="store.loading"
      @click="onSearch"
    >
      Найти
    </a-button>
  </a-flex>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import dayjs, { type Dayjs } from 'dayjs';
import { getCalendarPrices } from '@/actions/flight';
import { useFlightStore } from '@/store/flight';
import type { PassengerCountKey } from '@/types/flight';
import AutocompleteInput from './AutocompleteInput.vue';

const store = useFlightStore();
const router = useRouter();

const passengerRows: { key: PassengerCountKey; title: string; subtitle: string }[] = [
  { key: 'adt', title: 'Взрослые', subtitle: 'от 12 лет' },
  { key: 'chd', title: 'Дети', subtitle: 'от 2 до 12 лет' },
  { key: 'inf', title: 'Младенцы', subtitle: 'до 2 лет, без места' },
];

const cabinOptions = [
  { label: 'Эконом', value: 'economy' },
  { label: 'Бизнес', value: 'business' },
];

const passengersLabel = computed(
  () => `${store.passengersCount}, ${store.searchForm.cabin === 'business' ? 'Бизнес' : 'Эконом'}`,
);

const rangeDates = computed({
  get: () => {
    const { date: from, returnDate: to } = store.searchForm;
    return from && to ? ([from, to] as [string, string]) : undefined;
  },
  set: (val) => store.setDates(val?.[0] ?? null, val?.[1] ?? null),
});

const oneWayDate = computed({
  get: () => store.searchForm.date ?? undefined,
  set: (val?: string) => store.setDates(val ?? null, null),
});

const oneWay = computed({
  get: () => !store.searchForm.isRoundTrip,
  set: (val: boolean) => (store.searchForm.isRoundTrip = !val),
});

const isPast = (d: Dayjs) => d.isBefore(dayjs(), 'day');

const prices = ref<Record<string, number>>({});

const onOpen = async (open: boolean) => {
  const { from, to } = store.searchForm;
  if (!open || !from.code || !to.code) return;
  try {
    prices.value = (await getCalendarPrices(from.code, to.code)).data;
  } catch {
    prices.value = {};
  }
};

const cheapDates = computed(() => {
  const sorted = Object.entries(prices.value).sort(([, a], [, b]) => a - b);
  return new Set(sorted.slice(0, Math.ceil(sorted.length * 0.2)).map(([day]) => day));
});

const isCheap = (d: Dayjs) => cheapDates.value.has(d.format('YYYY-MM-DD'));

const onSearch = async () => {
  if (await store.search()) await router.push('/search-results');
  else if (store.error) void message.error(store.error);
};
</script>

<style lang="scss" scoped>
.search-form {
  padding: 8px;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.field {
  flex: 1 1 0;
  min-width: 160px;
}

.dates {
  flex: 2 1 0;
  min-width: 260px;
}

.search-btn {
  padding: 0 32px;
}

.brand {
  color: var(--brand);
}

.passengers :deep(input) {
  cursor: pointer;
}

.popup {
  width: 320px;
  padding: 8px;
}

.popup-title {
  margin-bottom: 16px;
  font-size: 20px;
  font-weight: 700;
}

.passenger-row {
  margin-bottom: 20px;
}

.row-title {
  margin-bottom: 4px;
  font-size: 16px;
  font-weight: 700;
}

.cheap {
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 50%;
    width: 4px;
    height: 4px;
    margin-left: -2px;
    border-radius: 50%;
    background: #21ba45;
  }
}
</style>
