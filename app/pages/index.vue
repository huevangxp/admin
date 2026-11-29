<script setup lang="ts">
import type { BarChartItem } from '~/components/ui/UiBarChart.vue'

const api = useApi()
const { formatDate } = useDateFormat()

const name = useCookie<string | null>('name')
const role = useCookie<string | null>('role')
const profile = useCookie<string | null>('profile')

const check = ref(1)
const statsLoading = ref(true)

const ministries = ref<any[]>([])
const provinces = ref<any[]>([])
const cities = ref<any[]>([])
const centralDepts = ref<any[]>([])
const ruralDepts = ref<any[]>([])
const offices = ref<any[]>([])
const employees = ref<any[]>([])
const admins = ref<any[]>([])

const levels = [
  {
    id: 1,
    icon: 'mdi-bank-outline',
    name: 'ຂັ້ນກະຊວງ',
    en: 'Ministry Level',
    subtitle: 'ສໍານັກງານອົງການ, ກົມ ແລະ ພະແນກ',
  },
  {
    id: 2,
    icon: 'mdi-map-marker-radius-outline',
    name: 'ຂັ້ນແຂວງ',
    en: 'Provincial Level',
    subtitle: 'ແຂວງ, ນະຄອນຫຼວງ, ພະແນກ ແລະ ຂະແໜງ',
  },
  {
    id: 3,
    icon: 'mdi-home-city-outline',
    name: 'ຂັ້ນເມືອງ',
    en: 'District Level',
    subtitle: 'ເມືອງ, ຫ້ອງການເມືອງ ແລະ ຂະໜ່ວຍງານ',
  },
]

const totalDepartments = computed(() => centralDepts.value.length + ruralDepts.value.length)

const kpiCards = computed(() => [
  {
    label: 'ກະຊວງ ແລະ ອົງການ',
    en: 'Total Ministries',
    value: ministries.value.length,
    icon: 'mdi-bank-outline',
    iconBg: 'bg-teal-50 text-teal-600 ring-teal-600/15',
  },
  {
    label: 'ແຂວງ ແລະ ນະຄອນຫຼວງ',
    en: 'Total Provinces',
    value: provinces.value.length,
    icon: 'mdi-map-marker-radius-outline',
    iconBg: 'bg-sky-50 text-sky-600 ring-sky-600/15',
  },
  {
    label: 'ເມືອງທັງໝົດ',
    en: 'Total Districts',
    value: cities.value.length,
    icon: 'mdi-home-city-outline',
    iconBg: 'bg-indigo-50 text-indigo-600 ring-indigo-600/15',
  },
  {
    label: 'ກົມ ແລະ ພະແນກ',
    en: 'Total Departments',
    value: totalDepartments.value,
    icon: 'mdi-office-building-outline',
    iconBg: 'bg-amber-50 text-amber-600 ring-amber-600/15',
  },
  {
    label: 'ພະນັກງານ-ສະມາຊິກ',
    en: 'Total Employees',
    value: employees.value.length,
    icon: 'mdi-account-group-outline',
    iconBg: 'bg-emerald-50 text-emerald-600 ring-emerald-600/15',
  },
  {
    label: 'ຜູ້ດູແລລະບົບ',
    en: 'Total Administrators',
    value: admins.value.length,
    icon: 'mdi-shield-account-outline',
    iconBg: 'bg-violet-50 text-violet-600 ring-violet-600/15',
  },
])

const structureDistribution = computed<BarChartItem[]>(() => [
  { label: 'ກະຊວງ / ອົງການ (Ministries)', value: ministries.value.length, color: 'bg-teal-500' },
  { label: 'ກົມຂັ້ນສູນກາງ (Central Depts)', value: centralDepts.value.length, color: 'bg-sky-500' },
  { label: 'ແຂວງ / ນະຄອນຫຼວງ (Provinces)', value: provinces.value.length, color: 'bg-indigo-500' },
  { label: 'ພະແນກຂັ້ນແຂວງ (Provincial Depts)', value: ruralDepts.value.length, color: 'bg-amber-500' },
  { label: 'ເມືອງທັງໝົດ (Districts)', value: cities.value.length, color: 'bg-emerald-500' },
  { label: 'ຫ້ອງການເມືອງ (District Offices)', value: offices.value.length, color: 'bg-violet-500' },
])

const ministryChartItems = computed<BarChartItem[]>(() =>
  ministries.value.map((m) => {
    const deptCount = centralDepts.value.filter(d => d.ministry_id === m.id).length
    return {
      label: m.ministry_title || '—',
      value: deptCount,
    }
  }),
)

const provinceChartItems = computed<BarChartItem[]>(() =>
  provinces.value.map((p) => {
    const deptCount = ruralDepts.value.filter(d => d.province_id == p.id).length
    const distCount = cities.value.filter(c => c.province_id == p.id).length
    return {
      label: p.province_title || '—',
      value: deptCount,
      secondaryValue: distCount,
      secondaryLabel: 'ເມືອງ',
    }
  }),
)

const roleLabel = computed(() => {
  if (role.value === 'super_admin') return 'Super Admin • ຜູ້ດູແລລະບົບສູງສຸດ'
  if (role.value === 'ministry_admin') return 'Ministry Admin • ຜູ້ດູແລຂັ້ນກະຊວງ'
  if (role.value === 'rural_admin') return 'Rural Admin • ຜູ້ດູແລຂັ້ນແຂວງ'
  return role.value || 'Administrator'
})

async function loadExecutiveStats() {
  statsLoading.value = true
  try {
    const results = await Promise.allSettled([
      api.get<any[]>('/ministry'),
      api.get<any[]>('/reports-provinces'),
      api.get<any[]>('/reports-city'),
      api.get<any[]>('/departmentOga'),
      api.get<any[]>('/reports-provinces-department'),
      api.get<any[]>('/reports-offices'),
      api.get<any[]>('/employee-report'),
      api.get<any>('/users'),
    ])

    ministries.value = results[0].status === 'fulfilled' && Array.isArray(results[0].value) ? results[0].value : []
    provinces.value = results[1].status === 'fulfilled' && Array.isArray(results[1].value) ? results[1].value : []
    cities.value = results[2].status === 'fulfilled' && Array.isArray(results[2].value) ? results[2].value : []
    centralDepts.value = results[3].status === 'fulfilled' && Array.isArray(results[3].value) ? results[3].value : []
    ruralDepts.value = results[4].status === 'fulfilled' && Array.isArray(results[4].value) ? results[4].value : []
    offices.value = results[5].status === 'fulfilled' && Array.isArray(results[5].value) ? results[5].value : []
    employees.value = results[6].status === 'fulfilled' && Array.isArray(results[6].value) ? results[6].value : []

    if (results[7].status === 'fulfilled') {
      const u = results[7].value
      admins.value = Array.isArray(u) ? u : (Array.isArray(u?.rows) ? u.rows : [])
    }
  }
  finally {
    statsLoading.value = false
  }
}

onMounted(() => {
  loadExecutiveStats()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Institutional Government Hero Banner -->
    <section class="relative overflow-hidden rounded-3xl bg-[#0F172A] shadow-lg">
      <img
        src="/images/gov-hero.jpg"
        alt="Lao PDR Government Palace"
        class="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35"
      >
      <div class="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0F172A]/95 via-[#0F172A]/80 to-[#0F766E]/75" />

      <div class="relative z-10 flex flex-col gap-5 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex items-start gap-4">
          <div class="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/95 p-1.5 shadow-md ring-4 ring-white/15 sm:flex">
            <img src="/logo.png" alt="Lao Emblem" class="h-full w-full object-contain">
          </div>
          <div>
            <div class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-teal-200 ring-1 ring-white/15 backdrop-blur-xs">
              <UiLaoFlag :width="18" :height="12" />
              <span>ສາທາລະນະລັດ ປະຊາທິປະໄຕ ປະຊາຊົນລາວ</span>
            </div>
            <h2 class="mt-3 text-xl font-bold tracking-tight text-white sm:text-2xl lg:text-3xl">
              ຍິນດີຕ້ອນຮັບ, {{ name || 'ຜູ້ດູແລລະບົບ' }}
            </h2>
            <p class="mt-1 text-xs text-slate-300 sm:text-sm">
              Executive Dashboard — ພາບລວມສະຖິຕິກົງຈັກການຈັດຕັ້ງລັດຖະບານແຫ່ງ ສປປລາວ
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <div class="flex items-center gap-2.5 rounded-2xl bg-white/10 px-4 py-2.5 text-white ring-1 ring-white/15 backdrop-blur-sm">
            <img
              :src="profile || '/logo.png'"
              alt="avatar"
              class="h-9 w-9 rounded-full object-cover ring-2 ring-teal-400/50"
            >
            <div class="text-xs">
              <p class="font-semibold">{{ roleLabel }}</p>
              <p class="text-teal-200">{{ formatDate(new Date()) }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 6 Real-API Executive KPI Cards -->
    <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <div
        v-for="(kpi, idx) in kpiCards"
        :key="idx"
        class="tw-card flex flex-col justify-between p-5 transition duration-150 hover:-translate-y-0.5 hover:shadow-md"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl ring-1 ring-inset" :class="kpi.iconBg">
            <UiIcon :name="kpi.icon" size="26" />
          </div>
          <span class="text-[11px] font-medium text-slate-400">{{ kpi.en }}</span>
        </div>
        <div class="mt-4">
          <div v-if="statsLoading" class="h-7 w-16 animate-pulse rounded-lg bg-slate-200" />
          <p v-else class="text-2xl font-bold tracking-tight text-slate-900">
            {{ kpi.value.toLocaleString() }}
          </p>
          <p class="mt-0.5 text-xs font-medium text-slate-500">{{ kpi.label }}</p>
        </div>
      </div>
    </section>

    <!-- Real-Data Statistical Charts -->
    <section class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <UiBarChart
        title="ການແຈກຢາຍໂຄງສ້າງກົງຈັກ"
        subtitle="Organizational Structure Distribution"
        icon="mdi-sitemap-outline"
        :items="structureDistribution"
        :max-items="6"
      />
      <UiBarChart
        title="ສະຖິຕິກົມຕາມກະຊວງ"
        subtitle="Departments by Ministry (Top 6)"
        icon="mdi-bank-outline"
        :items="ministryChartItems"
        unit="ກົມ"
        bar-class="bg-gradient-to-r from-sky-500 to-blue-600"
        :max-items="6"
      />
      <UiBarChart
        title="ສະຖິຕິພະແນກຕາມແຂວງ"
        subtitle="Provincial Departments (Top 6)"
        icon="mdi-map-marker-radius-outline"
        :items="provinceChartItems"
        unit="ພະແນກ"
        bar-class="bg-gradient-to-r from-amber-500 to-amber-600"
        :max-items="6"
      />
    </section>

    <!-- Three Organizational Level Selector Cards -->
    <section>
      <div class="mb-3 flex items-center justify-between">
        <div>
          <h3 class="text-base font-bold text-slate-900">ສະຖິຕິລາຍລະອຽດຕາມລະດັບການຈັດຕັ້ງ</h3>
          <p class="text-xs text-slate-500">Select an administrative level to inspect live statistical tables</p>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          v-for="item in levels"
          :key="item.id"
          type="button"
          class="group flex items-center gap-4 rounded-2xl border p-5 text-left transition-all duration-150 cursor-pointer"
          :class="check === item.id
            ? 'border-teal-600 bg-gradient-to-br from-[#0D9488] to-[#0F766E] text-white shadow-lg shadow-teal-700/20'
            : 'border-slate-200/80 bg-white text-slate-800 shadow-2xs hover:border-teal-300 hover:shadow-md'"
          @click="check = item.id"
        >
          <div
            class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition"
            :class="check === item.id
              ? 'bg-white/20 text-white'
              : 'bg-teal-50 text-teal-600 group-hover:bg-teal-100'"
          >
            <UiIcon :name="item.icon" size="26" />
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span class="text-base font-bold">{{ item.name }}</span>
              <span
                class="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                :class="check === item.id ? 'bg-white/15 text-teal-50' : 'bg-slate-100 text-slate-500'"
              >
                {{ item.en }}
              </span>
            </div>
            <div
              class="mt-1 truncate text-xs"
              :class="check === item.id ? 'text-teal-100' : 'text-slate-500'"
            >
              {{ item.subtitle }}
            </div>
          </div>
          <UiIcon
            name="mdi-chevron-right"
            size="20"
            :color="check === item.id ? 'text-white/80' : 'text-slate-300 group-hover:text-teal-600'"
          />
        </button>
      </div>
    </section>

    <!-- Active Organizational Level Statistical Table -->
    <section>
      <DashboardMinistry v-if="check === 1" />
      <DashboardProvince v-else-if="check === 2" />
      <DashboardCity v-else-if="check === 3" />
    </section>
  </div>
</template>
