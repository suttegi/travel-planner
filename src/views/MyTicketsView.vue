<template>
  <div class="page">
    <div class="container tickets">
      <h1 class="page-title">Мои билеты</h1>

      <a-flex v-if="store.loading" justify="center" class="state">
        <a-spin size="large" />
      </a-flex>
      <a-alert v-else-if="store.error" type="error" :message="store.error" show-icon />
      <a-card v-else-if="!store.bookings.length" :bordered="false" class="brand-card">
        <a-empty description="Пока нет билетов">
          <router-link to="/"
            ><a-button type="primary" size="large">Найти билеты</a-button></router-link
          >
        </a-empty>
      </a-card>

      <template v-else>
        <flight-item
          v-for="b in store.bookings"
          :key="b.book_id"
          :flight="b.flight"
          hide-price
          @details="openDetails(b)"
        >
          <a-flex justify="space-between" align="center" wrap="wrap" gap="small">
            <a-flex align="center" wrap="wrap" gap="small">
              <a-tag color="green" class="book-id">{{ b.book_id }}</a-tag>
              <a-tag v-for="p in b.passengers" :key="p.docNumber">
                <template #icon><user-outlined /></template>
                {{ p.lastName }} {{ p.firstName }}
              </a-tag>
            </a-flex>
            <span class="caption muted">
              Тариф {{ b.fare.name }} · оформлено {{ formatCreated(b.createdAt) }}
            </span>
          </a-flex>
        </flight-item>
      </template>
    </div>

    <flight-details-modal
      v-if="detailsBooking"
      v-model="showDetails"
      :flight="detailsBooking.flight"
      :passengers="detailsBooking.passengers"
      hide-price
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import dayjs from 'dayjs';
import { useFlightStore } from '@/store/flight';
import type { Booking } from '@/types/flight';
import FlightItem from '@/components/flight/FlightItem.vue';
import { lazy } from '@/components/lazy';

const FlightDetailsModal = lazy(() => import('@/components/flight/FlightDetailsModal.vue'));

const store = useFlightStore();
const showDetails = ref(false);
const detailsBooking = ref<Booking | null>(null);

onMounted(() => store.loadBookings());

const openDetails = (booking: Booking) => {
  detailsBooking.value = booking;
  showDetails.value = true;
};

const formatCreated = (iso: string) => dayjs(iso).format('DD.MM.YYYY, HH:mm');
</script>

<style scoped>
.tickets {
  max-width: 900px;
  padding-top: 24px;
}

.state {
  padding: 64px;
}

.book-id {
  font-weight: 700;
}
</style>
