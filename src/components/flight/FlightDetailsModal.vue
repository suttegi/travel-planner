<template>
  <a-modal v-model:open="open" title="Детали перелёта" :width="700" class="details">
    <template v-if="flight">
      <div class="body">
        <div v-for="(leg, idx) in flight.legs" :key="idx" class="leg">
          <div class="leg-title">{{ leg.departure.city }} — {{ leg.arrival.city }}</div>

          <div v-for="segment in leg.segments" :key="segment.carrier.number">
            <a-flex justify="space-between" align="center" class="carrier">
              <a-flex align="center" gap="small">
                <a-avatar :src="airlineIcon" :alt="segment.carrier.name" />
                <div>
                  <div class="strong">{{ segment.carrier.name }}</div>
                  <div class="caption muted">{{ segment.duration }}</div>
                </div>
              </a-flex>
              <a-tag color="blue">Рейс {{ segment.carrier.number }}</a-tag>
            </a-flex>

            <a-timeline class="timeline">
              <a-timeline-item
                v-for="point in [segment.departure, segment.arrival]"
                :key="point.code"
                color="green"
              >
                <a-flex gap="middle">
                  <div class="point-time">
                    <div class="strong">{{ point.time }}</div>
                    <div class="caption muted">{{ point.date }}</div>
                  </div>
                  <div>
                    <div class="strong">{{ point.city }}</div>
                    <div class="caption muted">{{ point.airport }}, {{ point.code }}</div>
                  </div>
                </a-flex>
              </a-timeline-item>
            </a-timeline>

            <a-alert
              v-if="segment.layover"
              type="info"
              :message="`Пересадка в городе ${segment.arrival.city}`"
              :description="segment.layover"
              class="layover"
            />
          </div>
        </div>
      </div>
    </template>

    <template #footer>
      <a-flex v-if="flight && !hidePrice" justify="space-between" align="center">
        <a-flex align="baseline" gap="small">
          <span class="total">
            Итого:
            <span :class="{ 'text-gradient': flight.oldPrice }"
              >{{ flight.price.toLocaleString('ru-RU') }} ₸</span
            >
          </span>
          <span v-if="flight.oldPrice" class="strike muted">
            {{ flight.oldPrice.toLocaleString('ru-RU') }} ₸
          </span>
        </a-flex>
        <a-button v-if="!hideSelect" type="primary" size="large" @click="onSelect(flight)">
          Выбрать
        </a-button>
      </a-flex>
      <a-flex v-else-if="passengers?.length" wrap="wrap" gap="small">
        <a-tag v-for="p in passengers" :key="p.docNumber">
          <template #icon><user-outlined /></template>
          {{ p.lastName }} {{ p.firstName }}
        </a-tag>
      </a-flex>
      <span v-else />
    </template>
  </a-modal>
</template>

<script setup lang="ts">
import airlineIcon from '@/assets/icons/airline.svg';
import type { Flight, Passenger } from '@/types/flight';

defineProps<{
  flight: Flight | null;
  hideSelect?: boolean;
  hidePrice?: boolean;
  passengers?: Passenger[];
}>();
const emit = defineEmits<{ select: [flight: Flight] }>();

const open = defineModel<boolean>({ default: false });

const onSelect = (flight: Flight) => {
  open.value = false;
  emit('select', flight);
};
</script>

<style lang="scss" scoped>
.body {
  max-height: 65vh;
  overflow-y: auto;
  padding-right: 8px;
}

.leg {
  margin-bottom: 24px;
}

.leg-title {
  margin-bottom: 16px;
  font-size: 18px;
  font-weight: 700;
}

.carrier {
  margin-bottom: 16px;
}

.strong {
  font-weight: 700;
}

.timeline {
  margin-top: 8px;
}

.point-time {
  width: 70px;
}

.layover {
  margin-bottom: 16px;
}

.total {
  font-size: 22px;
  font-weight: 700;
}
</style>
