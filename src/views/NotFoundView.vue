<template>
  <a-result status="404" title="404" sub-title="Такой страницы не существует">
    <template #extra>
      <router-link to="/">
        <a-button type="primary" size="large">На главную</a-button>
      </router-link>
    </template>
  </a-result>
</template>
