<template>
  <a-card
    :bordered="false"
    hoverable
    class="brand-card flight-item"
    @click="$emit('details', flight)"
  >
    <a-flex
      v-if="!hidePrice && (isCheapest || isFastest || flight.oldPrice)"
      gap="4"
      class="labels"
    >
      <div v-if="isCheapest" class="label cheapest">Самый дешёвый</div>
      <div v-if="isFastest" class="label fastest">Самый быстрый</div>
      <div v-if="flight.oldPrice" class="label discount">Скидка</div>
    </a-flex>

    <a-flex v-if="!hidePrice" justify="space-between" align="center" class="price-row">
      <a-flex align="baseline" gap="small">
        <div class="price" :class="{ 'text-gradient': flight.oldPrice }">
          {{ formatPrice(flight.price) }} ₸
        </div>
        <div v-if="flight.oldPrice" class="strike muted">{{ formatPrice(flight.oldPrice) }} ₸</div>
      </a-flex>
      <a-button type="primary" size="large" @click.stop="$emit('select', flight)">Выбрать</a-button>
    </a-flex>

    <a-flex v-for="(leg, idx) in flight.legs" :key="idx" :class="{ 'leg-gap': idx > 0 }">
      <div class="logos">
        <img
          v-for="(segment, sIdx) in leg.segments.slice(0, 2)"
          :key="sIdx"
          src="@/assets/icons/airline.svg"
          :alt="segment.carrier.name"
          class="logo"
          :style="{ top: `${sIdx * 18}px`, zIndex: 2 - sIdx }"
        />
      </div>

      <div class="leg">
        <a-flex align="center" class="leg-main">
          <div class="time">{{ leg.departure.time }}</div>
          <div class="route">
            <a-flex align="center" gap="4" class="duration muted">
              <img src="@/assets/icons/avia_departure.svg" alt="" width="16" height="16" />
              <div class="duration-text">
                {{ leg.duration }} в пути, {{ transfersLabel(leg.transfers) }}
              </div>
              <img src="@/assets/icons/avia_arrival.svg" alt="" width="16" height="16" />
            </a-flex>
            <div class="route-line" />
            <a-flex justify="space-between" class="codes">
              <span>{{ leg.departure.code }}</span>
              <span v-for="segment in leg.segments" :key="segment.carrier.number">{{
                segment.arrival.code
              }}</span>
            </a-flex>
          </div>
          <div class="time">{{ leg.arrival.time }}</div>
        </a-flex>

        <a-flex justify="space-between">
          <div>
            <div class="city">{{ leg.departure.city }}</div>
            <div class="caption muted">{{ leg.departure.date }}</div>
          </div>
          <div class="right">
            <div class="city">{{ leg.arrival.city }}</div>
            <div class="caption muted">{{ leg.arrival.date }}</div>
          </div>
        </a-flex>
      </div>
    </a-flex>

    <template v-if="$slots.default">
      <a-divider />
      <slot />
    </template>
  </a-card>
</template>

<script setup lang="ts">
import type { Flight } from '@/types/flight';

defineProps<{
  flight: Flight;
  isCheapest?: boolean;
  isFastest?: boolean;
  hidePrice?: boolean;
}>();
defineEmits<{ details: [flight: Flight]; select: [flight: Flight] }>();

const formatPrice = (value: number) => value.toLocaleString('ru-RU');
const transfersLabel = (n: number) =>
  n === 0 ? 'прямой' : n === 1 ? '1 пересадка' : `${n} пересадки`;
</script>

<style lang="scss" scoped>
.flight-item {
  position: relative;
  margin-bottom: 24px;
  overflow: visible;
}

.labels {
  position: absolute;
  top: -1em;
  left: 24px;

  .label {
    border-radius: 12px;
    padding: 4px 12px;
    color: white;
    font-size: 15px;
    font-weight: 600;

    &.cheapest {
      background: var(--brand-green);
    }
    &.fastest {
      background: var(--brand-blue);
    }
    &.discount {
      background: var(--brand-gradient);
    }
  }
}

.price-row {
  margin-bottom: 24px;
}

.price {
  font-size: 26px;
  font-weight: 700;
  line-height: 32px;
}

.leg-gap {
  margin-top: 24px;
}

.logos {
  position: relative;
  flex-shrink: 0;
  width: 42px;
  height: 48px;
  margin-right: 16px;

  .logo {
    position: absolute;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 2px solid white;
    background: white;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
}

.leg {
  flex: 1;
  min-width: 0;
}

.leg-main {
  margin: 8px 0;
}

.route {
  flex: 1;
  min-width: 0;
  padding: 0 16px;
}

.time {
  font-size: 20px;
  font-weight: 600;
}

.city {
  font-weight: 500;
}

.right {
  text-align: right;
}

.duration {
  font-size: 15px;
  font-weight: 500;
}

.duration-text {
  flex: 1;
  overflow: hidden;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.route-line {
  height: 4px;
  margin: 4px 0;
  border-radius: 2px;
  background: var(--gray-button);
}

.codes {
  font-size: 13px;
  font-weight: 700;
  color: var(--brand-dark);
}
</style>
