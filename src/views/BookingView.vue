<template>
  <div class="page">
    <a-flex v-if="store.loading && !store.selectedFlight" justify="center" class="state">
      <a-spin size="large" />
    </a-flex>
    <div v-else-if="!store.selectedFlight" class="container">
      <a-result status="warning" :title="store.error ?? 'Рейс не найден'">
        <template #extra>
          <router-link to="/"><a-button type="primary">Новый поиск</a-button></router-link>
        </template>
      </a-result>
    </div>

    <a-flex v-else gap="large" class="container booking-layout">
      <a-form ref="formRef" :model="store.$state" layout="vertical" class="main">
        <section class="booking-section">
          <div class="section-title">Выберите тариф</div>
          <a-radio-group v-model:value="store.selectedFareId" class="fares">
            <a-row :gutter="16">
              <a-col v-for="fare in store.fares" :key="fare.id" :span="8">
                <a-card
                  hoverable
                  class="fare-card"
                  :class="{ selected: store.selectedFareId === fare.id }"
                  @click="store.selectedFareId = fare.id"
                >
                  <a-radio :value="fare.id" class="fare-name">{{ fare.name }}</a-radio>
                  <ul class="features caption">
                    <li v-for="feat in fare.features" :key="feat.text">
                      <check-outlined v-if="feat.included" class="ok" />
                      <close-outlined v-else class="muted" />
                      {{ feat.text }}
                    </li>
                  </ul>
                  <div class="fare-price">
                    <div v-if="fare.oldPrice" class="strike muted caption">
                      {{ formatPrice(fare.oldPrice) }} ₸
                    </div>
                    <div class="price" :class="{ 'text-gradient': fare.oldPrice }">
                      {{ formatPrice(fare.price) }} ₸
                    </div>
                  </div>
                </a-card>
              </a-col>
            </a-row>
          </a-radio-group>
        </section>

        <passenger-form
          v-for="(_, index) in store.passengers"
          :key="index"
          v-model="store.passengers[index]!"
          :index="index"
        />

        <section class="booking-section">
          <div class="section-title">Контактные данные</div>
          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item
                label="Телефон"
                :name="['contact', 'phone']"
                :rules="[
                  { pattern: /^\d{10}$/, required: true, message: 'Введите номер полностью' },
                ]"
              >
                <a-input
                  :value="store.contact.phone"
                  addon-before="+7"
                  placeholder="7001234567"
                  :maxlength="10"
                  @update:value="(v: string) => (store.contact.phone = v.replace(/\D/g, ''))"
                />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item
                label="Email"
                :name="['contact', 'email']"
                :rules="[{ type: 'email', required: true, message: 'Неверный email' }]"
              >
                <a-input v-model:value="store.contact.email" placeholder="example@mail.com" />
              </a-form-item>
            </a-col>
          </a-row>
        </section>
      </a-form>

      <aside class="sidebar">
        <a-flex vertical gap="large" class="sticky">
          <a-card class="side-card">
            <div v-for="(leg, idx) in store.selectedFlight.legs" :key="idx" class="side-leg">
              <a-flex align="center" gap="small">
                <span class="time">{{ leg.departure.time }}</span>
                <span class="caption muted">{{ leg.departure.code }}</span>
                <div class="dashed" />
                <span class="caption muted">{{ leg.arrival.code }}</span>
                <span class="time">{{ leg.arrival.time }}</span>
              </a-flex>
              <a-flex justify="space-between" class="caption muted">
                <span>{{ leg.departure.date }}</span>
                <span>{{ leg.arrival.date }}</span>
              </a-flex>
            </div>
            <a-button type="link" class="details-link" @click="showDetails = true">
              Детали перелёта
            </a-button>
          </a-card>

          <a-card class="side-card">
            <a-flex justify="space-between" class="strong row">
              <span>Авиабилеты</span>
              <span>{{ formatPrice(store.ticketPrice) }} ₸</span>
            </a-flex>
            <a-flex justify="space-between" align="end" class="row">
              <span class="total-label">Итого к оплате:</span>
              <span class="total">{{ formatPrice(store.ticketPrice) }} ₸</span>
            </a-flex>
            <a-alert v-if="store.error" type="error" class="row error">
              <template #message>{{ store.error }}</template>
            </a-alert>
            <a-button type="primary" size="large" block :loading="store.loading" @click="onBook">
              Перейти к оплате
            </a-button>
          </a-card>
        </a-flex>
      </aside>
    </a-flex>

    <flight-details-modal
      v-if="store.selectedFlight"
      v-model="showDetails"
      :flight="store.selectedFlight"
      hide-select
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { message, type FormInstance } from 'ant-design-vue';
import { useFlightStore } from '@/store/flight';
import { lazy } from '@/components/lazy';

const PassengerForm = lazy(() => import('@/components/flight/PassengerForm.vue'));
const FlightDetailsModal = lazy(() => import('@/components/flight/FlightDetailsModal.vue'));

const store = useFlightStore();
const route = useRoute();
const router = useRouter();
const formRef = ref<FormInstance>();
const showDetails = ref(false);

onMounted(() => store.loadBooking(String(route.params.flightId)));

const onBook = async () => {
  try {
    await formRef.value?.validate();
  } catch {
    void message.warning('Проверьте данные пассажиров');
    return;
  }
  if (await store.book()) {
    void message.success(`Бронь ${store.orderId} оформлена`);
    await router.push('/my-tickets');
  }
};

const formatPrice = (value: number) => value.toLocaleString('ru-RU');
</script>

<style lang="scss" scoped>
.state {
  padding: 64px;
}

.booking-layout {
  max-width: 1200px;
  padding-top: 24px;
}

.main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
}

.sidebar {
  width: 32%;
  min-width: 320px;
  flex-shrink: 0;
}

.sticky {
  position: sticky;
  top: 100px;
}

.side-card {
  border-radius: 16px;
}

.side-leg + .side-leg {
  margin-top: 16px;
}

.time {
  font-size: 18px;
  font-weight: 700;
}

.dashed {
  flex: 1;
  border-bottom: 2px dashed #ccc;
}

.details-link {
  margin-top: 8px;
  padding: 0;
}

.strong {
  font-weight: 700;
}

.row {
  margin-bottom: 20px;
}

.error {
  white-space: pre-line;
}

.total-label {
  font-size: 18px;
  font-weight: 700;
}

.total {
  font-size: 22px;
  font-weight: 700;
  color: var(--brand);
}

.fares {
  display: block;
}

.fare-card {
  height: 100%;
  border-radius: 12px;
  transition: all 0.3s ease;

  :deep(.ant-card-body) {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  &.selected {
    border: 2px solid var(--brand);
    background: var(--brand-tint);
  }
}

.fare-name {
  margin-bottom: 8px;
  font-weight: 700;
}

.features {
  flex: 1;
  margin: 0;
  padding-left: 0;
  list-style: none;

  li {
    margin-bottom: 4px;
  }

  .ok {
    color: #21ba45;
  }
}

.fare-price {
  margin-top: 16px;
  text-align: center;
}

.price {
  font-size: 18px;
  font-weight: 700;
}
</style>
