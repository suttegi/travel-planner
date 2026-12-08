<template>
  <a-config-provider :locale="ruRU" :theme="theme">
    <a-layout class="layout">
      <app-header />
      <a-layout-content>
        <router-view #default="{ Component }">
          <keep-alive :include="cachedViews" :max="3">
            <component :is="Component" />
          </keep-alive>
        </router-view>
      </a-layout-content>
    </a-layout>
  </a-config-provider>
</template>

<script setup lang="ts">
import ruRU from 'ant-design-vue/es/locale/ru_RU';
import type { ThemeConfig } from 'ant-design-vue/es/config-provider/context';
import AppHeader from '@/components/AppHeader.vue';

const cachedViews = ['HomeView', 'SearchResultsView'];

const theme: ThemeConfig = {
  token: {
    colorPrimary: '#15803d',
    colorLink: '#005e85',
    borderRadius: 12,
    fontFamily: "'Open Sans', sans-serif",
    fontSize: 15,
  },
};
</script>

<style scoped>
.layout {
  min-height: 100vh;
  background: var(--page-bg);
}
</style>
