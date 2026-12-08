<template>
  <a-card class="auth-card" :bordered="false">
    <h1 class="page-title">Вход</h1>
    <a-form :model="form" layout="vertical" @finish="onSubmit">
      <a-form-item
        label="Логин"
        name="username"
        :rules="[{ required: true, message: 'Введите логин' }]"
      >
        <a-input v-model:value="form.username" size="large" />
      </a-form-item>
      <a-form-item
        label="Пароль"
        name="password"
        :rules="[{ required: true, message: 'Введите пароль' }]"
      >
        <a-input-password v-model:value="form.password" size="large" />
      </a-form-item>
      <a-alert v-if="auth.error" type="error" :message="auth.error" show-icon class="mb" />
      <a-button type="primary" html-type="submit" size="large" block :loading="auth.loading">
        Войти
      </a-button>
    </a-form>
    <div class="switch">
      Нет аккаунта? <router-link to="/register">Зарегистрироваться</router-link>
    </div>
  </a-card>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();
const form = reactive({ username: '', password: '' });

onMounted(() => (auth.error = null));

const onSubmit = async () => {
  const ok = await auth.login(form.username, form.password);
  if (!ok) return;
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/';
  await router.push(redirect);
};
</script>

<style scoped>
.mb {
  margin-bottom: 16px;
}

.switch {
  margin-top: 16px;
  text-align: center;
}
</style>
