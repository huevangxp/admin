<script setup lang="ts">
import type { BarChartItem } from '~/components/ui/UiBarChart.vue'
import type { ColumnChartItem } from '~/components/ui/UiColumnChart.vue'
import type { DonutSegment } from '~/components/ui/UiDonutChart.vue'

const api = useApi()
const { formatDate } = useDateFormat()

const name = useCookie<string | null>('name')
const role = useCookie<string | null>('role')
const profile = useCookie<string | null>('profile')

const check = ref(1)
const statsLoading = ref(true)

const ministries = ref<any[]>([])
const centralDepts = ref<any[]>([])
const centralDivisions = ref<any[]>([])
const provinces = ref<any[]>([])
const ruralDepts = ref<any[]>([])
const ruralSectors = ref<any[]>([])
const cities = ref<any[]>([])
const offices = ref<any[]>([])
const units = ref<any[]>([])
const employees = ref<any[]>([])

const levelTabs = [
  { id: 1, icon: 'mdi-bank-outline', name: 'ຂັ້ນກະຊວງ' },
  { id: 2, icon: 'mdi-map-marker-radius-outline', name: 'ຂັ້ນແຂວງ' },
  { id: 3, icon: 'mdi-home-city-outline', name: 'ຂັ້ນເມືອງ' },
]

// 1. Donut: Organizational Hierarchy Share
const hierarchySegments = computed<DonutSegment[]>(() => [
  {
    label: 'ຂັ້ນສູນກາງ (ກົມ + ພະແນກ)',
    value: centralDepts.value.length + centralDivisions.value.length,
    color: '#0D9488',
  },
  {
    label: 'ຂັ້ນແຂວງ (ພະແນກ + ຂະແໜງ)',
    value: ruralDepts.value.length + ruralSectors.value.length,
    color: '#0284C7',
  },
  {
    label: 'ຂັ້ນເມືອງ (ຫ້ອງການ + ໜ່ວຍງານ)',
    value: offices.value.length + units.value.length,
    color: '#D97706',
  },
])

// 2. Donut: Employee Leadership Position Breakdown
const leadershipSegments = computed<DonutSegment[]>(() => {
  const heads = employees.value.filter(e => e.position === 'ຫົວໜ້າ').length
  const deputies = employees.value.filter(e => e.position === 'ຄະນະ').length
  const others = Math.max(0, employees.value.length - heads - deputies)
  return [
    { label: 'ຫົວໜ້າ (Heads)', value: heads, color: '#0F766E' },
    { label: 'ຄະນະ (Deputies)', value: deputies, color: '#0284C7' },
    { label: 'ພະນັກງານອື່ນໆ (Other Staff)', value: others, color: '#64748B' },
  ]
})

// 3. Column Chart: Central Ministries (Departments vs Divisions)
const ministryColumnItems = computed<ColumnChartItem[]>(() =>
  ministries.value.map((m) => {
    const depts = centralDepts.value.filter(d => d.ministry_id === m.id)
    const deptIds = new Set(depts.map(d => d.id))
    const divs = centralDivisions.value.filter(div => deptIds.has(div.department_organization_id))
    return {
      label: m.ministry_title || '—',
      primary: depts.length,
      secondary: divs.length,
    }
  }),
)

// 4. Column Chart: Provinces (Provincial Departments vs Sectors)
const provinceColumnItems = computed<ColumnChartItem[]>(() =>
  provinces.value.map((p) => {
    const depts = ruralDepts.value.filter(d => d.province_id == p.id)
    const deptIds = new Set(depts.map(d => d.id))
    const secs = ruralSectors.value.filter(s => deptIds.has(s.rarul_department_id))
    return {
      label: p.province_title || '—',
      primary: depts.length,
      secondary: secs.length,
    }
  }),
)

// 5. Horizontal Bar: District Offices by Province
const provinceOfficesItems = computed<BarChartItem[]>(() =>
  provinces.value.map((p) => {
    const dists = cities.value.filter(c => c.province_id == p.id)
    const distIds = new Set(dists.map(c => c.id))
    const provinceOffices = offices.value.filter(o => distIds.has(o.city_id))
    return {
      label: p.province_title || '—',
      value: provinceOffices.length,
      secondaryValue: dists.length,
      secondaryLabel: 'ເມືອງ',
    }
  }),
)

// 6. Horizontal Bar: District Units by Province
const provinceUnitsItems = computed<BarChartItem[]>(() =>
  provinces.value.map((p) => {
    const dists = cities.value.filter(c => c.province_id == p.id)
    const distIds = new Set(dists.map(c => c.id))
    const provinceOffices = offices.value.filter(o => distIds.has(o.city_id))
    const officeIds = new Set(provinceOffices.map(o => o.id))
    const provinceUnits = units.value.filter(u => officeIds.has(u.office_id))
    return {
      label: p.province_title || '—',
      value: provinceUnits.length,
      secondaryValue: provinceOffices.length,
      secondaryLabel: 'ຫ້ອງການ',
    }
  }),
)

const roleLabel = computed(() => {
  if (role.value === 'super_admin') return 'Super Admin • ຜູ້ດູແລລະບົບສູງສຸດ'
  if (role.value === 'ministry_admin') return 'Ministry Admin • ຜູ້ດູແລຂັ້ນກະຊວງ'
  if (role.value === 'rural_admin') return 'Rural Admin • ຜູ້ດູແລຂັ້ນແຂວງ'
  return role.value || 'Administrator'
})

async function loadChartStats() {
  statsLoading.value = true
  try {
    const results = await Promise.allSettled([
      api.get<any[]>('/ministry'),
      api.get<any[]>('/departmentOga'),
      api.get<any[]>('/department'),
      api.get<any[]>('/reports-provinces'),
      api.get<any[]>('/reports-provinces-department'),
      api.get<any[]>('/reports-sector'),
      api.get<any[]>('/reports-city'),
      api.get<any[]>('/reports-offices'),
      api.get<any[]>('/reports-units'),
      api.get<any[]>('/employee-report'),
    ])

    ministries.value = results[0].status === 'fulfilled' && Array.isArray(results[0].value) ? results[0].value : []
    centralDepts.value = results[1].status === 'fulfilled' && Array.isArray(results[1].value) ? results[1].value : []
    centralDivisions.value = results[2].status === 'fulfilled' && Array.isArray(results[2].value) ? results[2].value : []
    provinces.value = results[3].status === 'fulfilled' && Array.isArray(results[3].value) ? results[3].value : []
    ruralDepts.value = results[4].status === 'fulfilled' && Array.isArray(results[4].value) ? results[4].value : []
    ruralSectors.value = results[5].status === 'fulfilled' && Array.isArray(results[5].value) ? results[5].value : []
    cities.value = results[6].status === 'fulfilled' && Array.isArray(results[6].value) ? results[6].value : []
    offices.value = results[7].status === 'fulfilled' && Array.isArray(results[7].value) ? results[7].value : []
    units.value = results[8].status === 'fulfilled' && Array.isArray(results[8].value) ? results[8].value : []
    employees.value = results[9].status === 'fulfilled' && Array.isArray(results[9].value) ? results[9].value : []
  }
  finally {
    statsLoading.value = false
  }
}

onMounted(() => {
  loadChartStats()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Compact Institutional Hero Banner -->
    <section class="relative overflow-hidden rounded-3xl bg-[#0F172A] shadow-lg">
      <img
        src="/images/gov-hero.jpg"
        alt="Lao PDR Government Palace"
        class="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35"
      >
      <div class="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0F172A]/95 via-[#0F172A]/80 to-[#0F766E]/75" />

      <div class="relative z-10 flex flex-col gap-4 p-6 sm:px-8 sm:py-7 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex items-center gap-4">
          <div class="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/95 p-1.5 shadow-md ring-4 ring-white/15 sm:flex">
            <img src="/logo.png" alt="Lao Emblem" class="h-full w-full object-contain">
          </div>
          <div>
            <div class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-0.5 text-[11px] font-medium text-teal-200 ring-1 ring-white/15">
              <UiLaoFlag :width="16" :height="11" />
              <span>ພາບລວມສະຖິຕິກົງຈັກການຈັດຕັ້ງລັດ</span>
            </div>
            <h2 class="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">
              ຍິນດີຕ້ອນຮັບ, {{ name || 'ຜູ້ດູແລລະບົບ' }}
            </h2>
            <p class="mt-0.5 text-xs text-slate-300">
              Analytics &amp; Visual Statistics Dashboard — ແຜນພູມສະຖິຕິກົງຈັກລັດຖະບານແຫ່ງ ສປປລາວ
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2.5 self-start rounded-2xl bg-white/10 px-4 py-2.5 text-white ring-1 ring-white/15 backdrop-blur-sm lg:self-auto">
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
    </section>

    <!-- Loading Skeleton for Charts -->
    <div v-if="statsLoading" class="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div v-for="n in 4" :key="n" class="tw-card p-5">
        <UiSkeleton :rows="4" />
      </div>
    </div>

    <!-- Rich Visual Analytics Charts (100% Real API Data, Zero KPI Stat Cards) -->
    <template v-else>
      <!-- Row 1: Donut / Ring Distribution Charts -->
      <section class="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <UiDonutChart
          title="ອັດຕາສ່ວນໂຄງສ້າງກົງຈັກລັດ"
          subtitle="Organizational Hierarchy Share (Central vs Provincial vs District)"
          icon="mdi-chart-donut"
          :segments="hierarchySegments"
          center-label="ຫົວໜ່ວຍລວມ"
          unit="ຫົວໜ່ວຍ"
        />

        <UiDonutChart
          title="ອັດຕາສ່ວນຕຳແໜ່ງພະນັກງານ"
          subtitle="Government Employee &amp; Leadership Breakdown"
          icon="mdi-account-group-outline"
          :segments="leadershipSegments"
          center-label="ພະນັກງານລວມ"
          unit="ຄົນ"
        />
      </section>

      <!-- Row 2: Grouped Vertical Column Comparison Charts -->
      <section class="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <UiColumnChart
          title="ປຽບທຽບ ກົມ ແລະ ພະແນກ ຕາມກະຊວງ"
          subtitle="Central Ministries — Departments (ກົມ) vs Divisions (ພະແນກ)"
          icon="mdi-bank-outline"
          :items="ministryColumnItems"
          primary-label="ກົມ"
          secondary-label="ພະແນກ"
          primary-color="#0D9488"
          secondary-color="#0284C7"
          :max-items="8"
        />

        <UiColumnChart
          title="ປຽບທຽບ ພະແນກ ແລະ ຂະແໜງ ຕາມແຂວງ"
          subtitle="Provinces — Provincial Departments (ພະແນກ) vs Sectors (ຂະແໜງ)"
          icon="mdi-map-marker-radius-outline"
          :items="provinceColumnItems"
          primary-label="ພະແນກ"
          secondary-label="ຂະແໜງ"
          primary-color="#4F46E5"
          secondary-color="#D97706"
          :max-items="8"
        />
      </section>

      <!-- Row 3: Ranked Horizontal Bar Charts for Local/District Structure -->
      <section class="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <UiBarChart
          title="ສະຖິຕິຫ້ອງການເມືອງຕາມແຂວງ"
          subtitle="District Offices by Province (Top 8)"
          icon="mdi-office-building-marker-outline"
          :items="provinceOfficesItems"
          unit="ຫ້ອງການ"
          bar-class="bg-gradient-to-r from-violet-500 to-indigo-600"
          :max-items="8"
        />

        <UiBarChart
          title="ສະຖິຕິໜ່ວຍງານຂັ້ນເມືອງຕາມແຂວງ"
          subtitle="District Units by Province (Top 8)"
          icon="mdi-lan"
          :items="provinceUnitsItems"
          unit="ໜ່ວຍງານ"
          bar-class="bg-gradient-to-r from-amber-500 to-orange-600"
          :max-items="8"
        />
      </section>
    </template>

    <!-- Compact Segmented Level Tabs + Detailed Statistical Table -->
    <section class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="text-base font-bold text-slate-900">ຕາຕະລາງສະຖິຕິລາຍລະອຽດ</h3>
          <p class="text-xs text-slate-500">Detailed Statistical Data by Administrative Level</p>
        </div>

        <div class="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
          <button
            v-for="tab in levelTabs"
            :key="tab.id"
            type="button"
            class="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition cursor-pointer"
            :class="check === tab.id
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'"
            @click="check = tab.id"
          >
            <UiIcon :name="tab.icon" size="16" />
            <span>{{ tab.name }}</span>
          </button>
        </div>
      </div>

      <DashboardMinistry v-if="check === 1" />
      <DashboardProvince v-else-if="check === 2" />
      <DashboardCity v-else-if="check === 3" />
    </section>
  </div>
</template>
