<template>
  <a-card class="auth-card" :bordered="false">
    <h1 class="page-title">Регистрация</h1>
    <a-form :model="form" layout="vertical" @finish="onSubmit">
      <a-form-item label="Логин" name="username" :rules="rules.username">
        <a-input v-model:value="form.username" size="large" />
      </a-form-item>
      <a-form-item label="Email" name="email" :rules="rules.email">
        <a-input v-model:value="form.email" size="large" placeholder="example@mail.com" />
      </a-form-item>
      <a-form-item label="Пароль" name="password" :rules="rules.password" has-feedback>
        <a-input-password v-model:value="form.password" size="large" />
      </a-form-item>
      <a-form-item
        label="Повторите пароль"
        name="confirm"
        :rules="rules.confirm"
        :dependencies="['password']"
        has-feedback
      >
        <a-input-password v-model:value="form.confirm" size="large" />
      </a-form-item>
      <a-alert v-if="auth.error" type="error" :message="auth.error" show-icon class="mb" />
      <a-button type="primary" html-type="submit" size="large" block :loading="auth.loading">
        Зарегистрироваться
      </a-button>
    </a-form>
    <div class="switch">Уже есть аккаунт? <router-link to="/login">Войти</router-link></div>
  </a-card>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import type { Rule } from 'ant-design-vue/es/form';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
const form = reactive({ username: '', email: '', password: '', confirm: '' });

onMounted(() => (auth.error = null));

const rules: Record<string, Rule[]> = {
  username: [
    { required: true, message: 'Введите логин' },
    { pattern: /^[a-zA-Z0-9_]{3,20}$/, message: '3–20 символов: латиница, цифры, _' },
  ],
  email: [
    { required: true, message: 'Введите email' },
    { type: 'email', message: 'Неверный email' },
  ],
  password: [
    { required: true, message: 'Введите пароль' },
    { min: 6, message: 'Минимум 6 символов' },
  ],
  confirm: [
    { required: true, message: 'Повторите пароль' },
    {
      validator: (_rule, value: string) =>
        value === form.password
          ? Promise.resolve()
          : Promise.reject(new Error('Пароли не совпадают')),
    },
  ],
};

const onSubmit = async () => {
  const ok = await auth.register({
    username: form.username,
    email: form.email,
    password: form.password,
  });
  if (!ok) return;
  void message.success(`Добро пожаловать, ${form.username}!`);
  await router.push('/');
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
