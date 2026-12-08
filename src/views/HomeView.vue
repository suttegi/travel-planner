<template>
  <section class="search-hero">
    <div class="container" style="text-align: center">
      <h1 class="search-hero__title">Авиабилеты по выгодным ценам</h1>
      <div class="search-hero__subtitle">Найдите и забронируйте перелёт за пару минут</div>
      <search-form />
    </div>
  </section>
</template>

<script setup lang="ts">
import SearchForm from '@/components/flight/SearchForm.vue';

defineOptions({ name: 'HomeView' });
</script>
