<template>
  <div class="page">
    <div class="container admin">
      <h1 class="page-title">Админ-панель</h1>

      <a-alert v-if="error" type="error" :message="error" show-icon class="mb" />

      <a-row :gutter="16" class="mb">
        <a-col :span="8">
          <a-card :bordered="false" class="brand-card">
            <a-statistic title="Пользователи" :value="users.length" :loading="loading" />
          </a-card>
        </a-col>
        <a-col :span="8">
          <a-card :bordered="false" class="brand-card">
            <a-statistic title="Бронирования" :value="bookings.length" :loading="loading" />
          </a-card>
        </a-col>
        <a-col :span="8">
          <a-card :bordered="false" class="brand-card">
            <a-statistic title="Выручка" :value="revenue" suffix="₸" :loading="loading" />
          </a-card>
        </a-col>
      </a-row>

      <a-card :bordered="false" class="brand-card">
        <a-tabs>
          <a-tab-pane key="bookings" tab="Бронирования">
            <a-table
              :columns="bookingColumns"
              :data-source="bookings"
              :loading="loading"
              row-key="book_id"
              :pagination="{ pageSize: 8 }"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'route'">{{
                  routeLabel(record as AdminBooking)
                }}</template>
                <template v-else-if="column.key === 'price'">
                  {{ record.fare.price.toLocaleString('ru-RU') }} ₸
                </template>
                <template v-else-if="column.key === 'createdAt'">
                  {{ dayjs(record.createdAt).format('DD.MM.YYYY HH:mm') }}
                </template>
              </template>
            </a-table>
          </a-tab-pane>
          <a-tab-pane key="users" tab="Пользователи">
            <a-table
              :columns="userColumns"
              :data-source="users"
              :loading="loading"
              row-key="id"
              :pagination="false"
            >
              <template #bodyCell="{ column, record }">
                <a-tag
                  v-if="column.key === 'role'"
                  :color="record.role === 'admin' ? 'red' : 'green'"
                >
                  {{ record.role }}
                </a-tag>
              </template>
            </a-table>
          </a-tab-pane>
        </a-tabs>
      </a-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import dayjs from 'dayjs';
import type { TableColumnsType } from 'ant-design-vue';
import { getAllBookings, getUsers } from '@/actions/admin';
import { useAsync } from '@/composables/useAsync';
import type { AdminBooking, AdminUser } from '@/types/auth';

const { data, loading, error, execute } = useAsync(
  async () => {
    const [users, bookings] = await Promise.all([getUsers(), getAllBookings()]);
    return { users: users.data, bookings: bookings.data };
  },
  { users: [] as AdminUser[], bookings: [] as AdminBooking[] },
);

const users = computed(() => data.value.users);
const bookings = computed(() => data.value.bookings);

const revenue = computed(() => bookings.value.reduce((sum, b) => sum + b.fare.price, 0));

const userColumns: TableColumnsType<AdminUser> = [
  { title: 'ID', dataIndex: 'id', width: 70 },
  { title: 'Логин', dataIndex: 'username' },
  { title: 'Email', dataIndex: 'email' },
  { title: 'Роль', key: 'role' },
  { title: 'Броней', dataIndex: 'bookings', width: 100 },
];

const bookingColumns: TableColumnsType<AdminBooking> = [
  { title: 'Номер', dataIndex: 'book_id' },
  { title: 'Пользователь', dataIndex: 'username' },
  { title: 'Маршрут', key: 'route' },
  { title: 'Тариф', dataIndex: ['fare', 'name'] },
  { title: 'Стоимость', key: 'price' },
  { title: 'Оформлено', key: 'createdAt' },
];

const routeLabel = (b: AdminBooking) =>
  b.flight.legs.map((l) => `${l.departure.code} → ${l.arrival.code}`).join(', ');

onMounted(() => void execute());
</script>

<style scoped>
.admin {
  padding-top: 24px;
}

.mb {
  margin-bottom: 16px;
}
</style>
