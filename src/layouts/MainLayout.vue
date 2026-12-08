<template>
  <a-layout class="layout">
    <a-layout-header class="main-header">
      <a-flex align="center" class="container">
        <router-link to="/" class="logo">Travel Planner</router-link>

        <a-flex align="center" gap="small" class="nav-pill">
          <img src="/assets/icons/avia.svg" alt="" width="24" height="24" />
          <span>Авиабилеты</span>
        </a-flex>

        <div class="spacer" />

        <router-link v-if="!auth.isLoggedIn" to="/login">
          <a-button type="text" size="large">
            <template #icon><user-outlined /></template>
            Войти
          </a-button>
        </router-link>

        <a-dropdown v-else placement="bottomRight" :trigger="['click']">
          <a-button type="text" size="large">
            <template #icon><user-outlined /></template>
            {{ auth.user?.username ?? 'Профиль' }}
          </a-button>
          <template #overlay>
            <a-menu @click="onMenu">
              <a-menu-item key="tickets">
                <template #icon><file-text-outlined /></template>
                Мои билеты
              </a-menu-item>
              <a-menu-item key="logout">
                <template #icon><logout-outlined /></template>
                Выйти
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </a-flex>
    </a-layout-header>

    <a-layout-content>
      <router-view />
    </a-layout-content>
  </a-layout>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();

onMounted(() => {
  if (auth.token && !auth.user) void auth.fetchMe();
});

const onMenu = ({ key }: { key: string | number }) => {
  if (key === 'tickets') void router.push('/my-tickets');
  if (key === 'logout') {
    auth.logout();
    void router.push('/');
  }
};
</script>

<style lang="scss" scoped>
.layout {
  min-height: 100vh;
  background: var(--page-bg);
}

.main-header {
  position: sticky;
  top: 0;
  z-index: 10;
  height: auto;
  padding: 0;
  line-height: normal;
  background: white;
  border-bottom: 1px solid #ebedf0;

  .container {
    padding-top: 8px;
    padding-bottom: 8px;
  }
}

.logo {
  font-size: 20px;
  font-weight: 700;
  color: var(--brand);
}

.nav-pill {
  min-height: 48px;
  margin-left: 24px;
  padding: 0 16px;
  border-radius: 12px;
  background: var(--brand-light);
  font-size: 16px;
}

.spacer {
  flex: 1;
}
</style>
