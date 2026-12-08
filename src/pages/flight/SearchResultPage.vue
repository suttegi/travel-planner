<template>
  <div class="page">
    <section class="search-hero search-hero--collapsed">
      <div class="container">
        <search-form />
      </div>
    </section>

    <a-flex gap="20" class="container results">
      <aside class="sidebar">
        <filter-sidebar :airlines="store.airlines" />
      </aside>

      <div class="list">
        <a-card v-if="store.loading" :bordered="false" class="brand-card state">
          <a-spin size="large" tip="Ищем лучшие предложения..." />
        </a-card>
        <a-alert v-else-if="store.error" type="error" :message="store.error" show-icon />
        <a-card
          v-else-if="!store.filteredFlights.length"
          :bordered="false"
          class="brand-card state"
        >
          <a-empty description="Ничего не найдено" />
        </a-card>
        <template v-else>
          <flight-item
            v-for="flight in store.filteredFlights"
            :key="flight.id"
            :flight="flight"
            :is-cheapest="flight.id === store.cheapestId"
            :is-fastest="flight.id === store.fastestId"
            @details="openDetails"
            @select="selectFlight"
          />
        </template>
      </div>
    </a-flex>

    <flight-details-modal v-model="showDetails" :flight="detailsFlight" @select="selectFlight" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useFlightStore } from '@/stores/flight';
import type { Flight } from '@/types/flight';
import SearchForm from '@/components/flight/SearchForm.vue';
import FilterSidebar from '@/components/flight/FilterSidebar.vue';
import FlightItem from '@/components/flight/FlightItem.vue';
import FlightDetailsModal from '@/components/flight/FlightDetailsModal.vue';

const store = useFlightStore();
const router = useRouter();

const showDetails = ref(false);
const detailsFlight = ref<Flight | null>(null);

const openDetails = (flight: Flight) => {
  detailsFlight.value = flight;
  showDetails.value = true;
};

const selectFlight = (flight: Flight) => {
  store.selectFlight(flight);
  void router.push(`/booking/${flight.id}`);
};
</script>

<style lang="scss" scoped>
.results {
  margin-top: 24px;
}

.sidebar {
  width: 32%;
  min-width: 320px;
  flex-shrink: 0;
}

.list {
  flex: 1;
  min-width: 0;
}

.state {
  padding: 32px;
  text-align: center;
}
</style>
