<template>
  <a-config-provider :locale="ruRU" :theme="theme">
    <router-view />
  </a-config-provider>
</template>

<script setup lang="ts">
import ruRU from 'ant-design-vue/es/locale/ru_RU';
import type { ThemeConfig } from 'ant-design-vue/es/config-provider/context';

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
