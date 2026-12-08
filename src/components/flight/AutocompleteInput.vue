<template>
  <a-select
    show-search
    size="large"
    class="autocomplete"
    :value="modelValue.code ?? undefined"
    :placeholder="label"
    :options="options"
    :filter-option="false"
    :not-found-content="loading ? undefined : 'Ничего не найдено'"
    :loading="loading"
    @search="onSearch"
    @change="onChange"
  >
    <template #suffixIcon>
      <img :src="type === 'from' ? fromIcon : toIcon" alt="" width="20" height="20" />
    </template>
    <template #notFoundContent>
      <a-flex v-if="loading" justify="center"><a-spin size="small" /></a-flex>
    </template>
    <template #option="{ label: name, country, value }">
      <a-flex justify="space-between" align="center">
        <div>
          <div class="name">{{ name }}</div>
          <div class="caption muted">{{ country }}</div>
        </div>
        <span class="caption muted">{{ value }}</span>
      </a-flex>
    </template>
  </a-select>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import type { SelectValue } from 'ant-design-vue/es/select';
import fromIcon from '@/assets/icons/search-from.svg';
import toIcon from '@/assets/icons/search-to.svg';
import { autocomplete } from '@/actions/flight';
import type { Location } from '@/types/flight';

const props = defineProps<{ type: 'from' | 'to'; modelValue: Location }>();
const emit = defineEmits<{ 'update:modelValue': [value: Location] }>();

const popularCities: Location[] = [
  { code: 'ALA', name: 'Алматы', country: 'Казахстан' },
  { code: 'NQZ', name: 'Астана', country: 'Казахстан' },
  { code: 'CIT', name: 'Шымкент', country: 'Казахстан' },
];

const label = computed(() => (props.type === 'from' ? 'Откуда' : 'Куда'));
const items = ref<Location[]>(popularCities);
const loading = ref(false);

const options = computed(() => {
  const list = [...items.value];
  if (props.modelValue.code && !list.some((i) => i.code === props.modelValue.code)) {
    list.unshift(props.modelValue);
  }
  return list.map((i) => ({ value: i.code ?? '', label: i.name ?? '', country: i.country }));
});

let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));

const fetchItems = async (q: string) => {
  if (q.length < 2) {
    items.value = popularCities;
    return;
  }
  loading.value = true;
  try {
    items.value = (await autocomplete(q)).data;
  } catch {
    items.value = [];
  } finally {
    loading.value = false;
  }
};

const onSearch = (q: string) => {
  clearTimeout(timer);
  timer = setTimeout(() => void fetchItems(q.trim()), 300);
};

const onChange = (code: SelectValue) => {
  const item = [...items.value, props.modelValue].find((i) => i.code === code);
  if (item) emit('update:modelValue', item);
};
</script>

<style scoped>
.autocomplete {
  width: 100%;
  text-align: left;
}

.name {
  font-weight: 600;
}
</style>
