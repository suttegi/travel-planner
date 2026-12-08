import { defineAsyncComponent, h, type Component } from 'vue';
import { Alert, Skeleton } from 'ant-design-vue';

export const lazy = (loader: () => Promise<Component | { default: Component }>) =>
  defineAsyncComponent({
    loader,
    delay: 150,
    timeout: 10000,
    loadingComponent: () => h(Skeleton, { active: true, paragraph: { rows: 4 } }),
    errorComponent: () =>
      h(Alert, { type: 'error', showIcon: true, message: 'Не удалось загрузить компонент' }),
  });
