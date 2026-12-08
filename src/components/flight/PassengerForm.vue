<template>
  <section class="booking-section">
    <div class="section-title">{{ typeLabels[model.type] }}</div>

    <a-row :gutter="16">
      <a-col :span="8">
        <a-form-item label="Фамилия" :name="field('lastName')" :rules="[required, latin]">
          <a-input v-model:value="model.lastName" placeholder="Как в документе, латиницей" />
        </a-form-item>
      </a-col>
      <a-col :span="8">
        <a-form-item label="Имя" :name="field('firstName')" :rules="[required, latin]">
          <a-input v-model:value="model.firstName" placeholder="Как в документе, латиницей" />
        </a-form-item>
      </a-col>
      <a-col :span="8">
        <a-form-item
          label="Дата рождения"
          :name="field('birthDate')"
          :rules="[required, { validator: ageMatchesType }]"
        >
          <a-date-picker
            v-model:value="model.birthDate"
            class="full"
            :format="DATE"
            :value-format="DATE"
            placeholder="ДД.ММ.ГГГГ"
            :disabled-date="(d: Dayjs) => d.isAfter(dayjs())"
          />
        </a-form-item>
      </a-col>

      <a-col :span="8">
        <a-form-item label="Гражданство" :name="field('citizenship')">
          <a-select
            v-model:value="model.citizenship"
            :options="countries"
            :field-names="{ label: 'name', value: 'code' }"
          />
        </a-form-item>
      </a-col>
      <a-col :span="8">
        <a-form-item label="Документ" :name="field('docType')">
          <a-select v-model:value="model.docType" :options="docOptions" />
        </a-form-item>
      </a-col>
      <a-col :span="8">
        <a-form-item label="Номер документа" :name="field('docNumber')" :rules="[required]">
          <a-input v-model:value="model.docNumber" placeholder="Номер документа" />
        </a-form-item>
      </a-col>

      <a-col v-if="model.docType !== 'birth_certificate'" :span="8">
        <a-form-item
          label="Срок действия документа"
          :name="field('docExpiry')"
          :rules="[required, { validator: inFuture }]"
        >
          <a-date-picker
            v-model:value="model.docExpiry"
            class="full"
            :format="DATE"
            :value-format="DATE"
            placeholder="ДД.ММ.ГГГГ"
            :disabled-date="(d: Dayjs) => d.isBefore(dayjs(), 'day')"
          />
        </a-form-item>
      </a-col>
      <a-col :span="8">
        <a-form-item label="Пол" :name="field('gender')">
          <a-radio-group v-model:value="model.gender">
            <a-radio value="male">Мужской</a-radio>
            <a-radio value="female">Женский</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-col>
    </a-row>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import dayjs, { type Dayjs } from 'dayjs';
import type { RuleObject } from 'ant-design-vue/es/form';
import { getCountries } from '@/actions/flight';
import type { Passenger, PassengerType } from '@/types/flight';

const props = defineProps<{ index: number }>();
const model = defineModel<Passenger>({ required: true });

const DATE = 'DD.MM.YYYY';

const field = (name: keyof Passenger) => ['passengers', props.index, name];

const typeLabels: Record<PassengerType, string> = {
  adult: 'Взрослый',
  child: 'Ребёнок',
  infant: 'Младенец',
};

const docOptions = [
  { label: 'Удостоверение личности РК', value: 'id_card' },
  { label: 'Паспорт', value: 'passport' },
  { label: 'Свидетельство о рождении', value: 'birth_certificate' },
];

const countries = ref([{ code: 'KZ', name: 'Казахстан' }]);

onMounted(() => {
  getCountries()
    .then(({ data }) => (countries.value = data))
    .catch(() => undefined);
});

const required: RuleObject = { required: true, message: 'Обязательное поле' };
const latin: RuleObject = { pattern: /^[a-zA-Z\s-]+$/, message: 'Только латиница' };

const parse = (v: string) => dayjs(v, DATE, true);

const inFuture = (_rule: RuleObject, v: string) =>
  !v || parse(v).isAfter(dayjs())
    ? Promise.resolve()
    : Promise.reject(new Error('Документ просрочен'));

const ageMatchesType = (_rule: RuleObject, v: string) => {
  if (!v) return Promise.resolve();
  const age = dayjs().diff(parse(v), 'year', true);
  const ok = { adult: age >= 12, child: age >= 2 && age < 12, infant: age >= 0 && age < 2 };
  return ok[model.value.type]
    ? Promise.resolve()
    : Promise.reject(
        new Error(`Возраст не подходит: ${typeLabels[model.value.type].toLowerCase()}`),
      );
};
</script>

<style scoped>
.full {
  width: 100%;
}
</style>
