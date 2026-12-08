import { defineBoot } from '#q-app';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import 'dayjs/locale/ru';
import 'ant-design-vue/dist/reset.css';
import '@/assets/styles/main.scss';
import { setupInterceptors } from '@/actions/api';

dayjs.extend(customParseFormat);
dayjs.locale('ru');

export default defineBoot(({ router }) => {
  setupInterceptors(router);
});
