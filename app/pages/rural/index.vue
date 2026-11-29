<script setup lang="ts">
const api = useApi()
const router = useRouter()
const provinceStore = useProvinceStore()
const { selectProvince } = useRuralNav()
const role = useCookie<string | null>('role')

const search = ref('')
const allRuralDepts = ref<any[]>([])
const allCities = ref<any[]>([])
const empModal = ref(false)
const empEntityId = ref<string | number>('')
const empEntityTitle = ref('')

const canManage = computed(() => role.value === 'super_admin' || role.value === 'rural_admin')

function openEmployees(data: any) {
  empEntityId.value = data.id
  empEntityTitle.value = data.province_title || ''
  empModal.value = true
}

const province = computed(() => provinceStore.province)
const loading = computed(() => provinceStore.loading)

const filteredProvinces = computed(() => {
  const rows: any[] = province.value?.rows ?? []
  const q = search.value.trim().toLowerCase()
  if (!q) return rows
  return rows.filter(p => String(p.province_title || '').toLowerCase().includes(q))
})

function getDeptCount(provinceId: string | number): number {
  return allRuralDepts.value.filter(d => d.province_id == provinceId).length
}

function getCityCount(provinceId: string | number): number {
  return allCities.value.filter(c => c.province_id == provinceId).length
}

async function moveDepartment(data: any) {
  await selectProvince({
    id: data.id,
    pid: data.pid ?? data.id,
    province_title: data.province_title,
    profile: data.profile,
  })
  router.push(`/rural/department/${data.id}`)
}

async function moveCity(data: any) {
  await selectProvince({
    id: data.id,
    pid: data.pid ?? data.id,
    province_title: data.province_title,
    profile: data.profile,
  })
  router.push(`/rural/city/data?id=${data.id}&pid=${data.pid ?? data.id}`)
}

onMounted(async () => {
  provinceStore.getProvince()
  provinceStore.getAllProvince()
  const [deptsRes, citiesRes] = await Promise.allSettled([
    api.get<any[]>('/reports-provinces-department'),
    api.get<any[]>('/reports-city'),
  ])
  allRuralDepts.value = deptsRes.status === 'fulfilled' && Array.isArray(deptsRes.value) ? deptsRes.value : []
  allCities.value = citiesRes.status === 'fulfilled' && Array.isArray(citiesRes.value) ? citiesRes.value : []
})
</script>

<template>
  <div class="space-y-6">
    <UiPageHeader
      title="ກົມຈັດຕັ້ງຂັ້ນທ້ອງຖີ່ນ"
      subtitle="Provincial &amp; Capital Administration Directory — ແຂວງ ແລະ ນະຄອນຫຼວງ"
      icon="mdi-map-marker-radius-outline"
      :breadcrumbs="[{ label: 'ກົມຈັດຕັ້ງຂັ້ນທ້ອງຖີ່ນ' }]"
    >
      <template #actions>
        <div class="relative w-full sm:w-72">
          <UiIcon name="mdi-magnify" size="18" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
          <input v-model="search" type="text" placeholder="ຄົ້ນຫາແຂວງ..." class="tw-input pl-9">
        </div>
      </template>
    </UiPageHeader>

    <UiSkeleton v-if="loading && !province?.rows?.length" :rows="6" />

    <UiEmptyState
      v-else-if="filteredProvinces.length === 0"
      icon="mdi-map-marker-off-outline"
      title="ບໍ່ພົບຂໍ້ມູນແຂວງ"
      description="ລອງຄົ້ນຫາດ້ວຍຄຳອື່ນ ຫຼື ກວດສອບຂໍ້ມູນໃນລະບົບ"
    />

    <div v-else class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <article
        v-for="data in filteredProvinces"
        :key="data.id"
        class="tw-card group flex cursor-pointer flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-teal-300 hover:shadow-lg"
        @click="moveDepartment(data)"
      >
        <!-- Provincial Building Banner -->
        <div class="relative h-32 overflow-hidden bg-slate-900">
          <img
            src="/images/province-banner.jpg"
            alt="Provincial Administration Building"
            class="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
          >
          <div class="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/30 to-transparent" />
          <span class="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-xs backdrop-blur-xs">
            <span class="h-1.5 w-1.5 rounded-full bg-white" />
            Active
          </span>
        </div>

        <!-- Overlapping Provincial Emblem -->
        <div class="relative -mt-12 flex justify-center">
          <div class="h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-white p-1 shadow-md ring-1 ring-slate-200/80">
            <img
              :src="data.profile || '/logo.png'"
              alt="Province Emblem"
              class="h-full w-full rounded-full object-cover"
            >
          </div>
        </div>

        <div class="flex flex-1 flex-col justify-between p-5 pt-3 text-center">
          <div>
            <h3 class="line-clamp-2 text-base font-bold text-slate-900 group-hover:text-teal-700 transition">
              {{ data.province_title }}
            </h3>
            <p class="mt-1 text-[11px] font-medium text-slate-400">
              Provincial Administration • Lao PDR
            </p>
          </div>

          <div class="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3.5 text-xs">
            <div class="rounded-xl bg-slate-50 px-2.5 py-2">
              <p class="text-[11px] text-slate-400">ຈຳນວນພະແນກ</p>
              <p class="mt-0.5 font-bold text-slate-800">{{ getDeptCount(data.id) }}</p>
            </div>
            <div class="rounded-xl bg-slate-50 px-2.5 py-2">
              <p class="text-[11px] text-slate-400">ຈຳນວນເມືອງ</p>
              <p class="mt-0.5 font-bold text-slate-800">{{ getCityCount(data.id) }}</p>
            </div>
          </div>

          <div class="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              class="flex items-center justify-center gap-1 rounded-xl bg-teal-50/80 py-2 text-xs font-semibold text-teal-700 transition hover:bg-teal-600 hover:text-white cursor-pointer"
              @click.stop="moveDepartment(data)"
            >
              <UiIcon name="mdi-domain" size="15" />
              <span>ພະແນກແຂວງ</span>
            </button>
            <button
              type="button"
              class="flex items-center justify-center gap-1 rounded-xl bg-sky-50/80 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-600 hover:text-white cursor-pointer"
              @click.stop="moveCity(data)"
            >
              <UiIcon name="mdi-city-variant-outline" size="15" />
              <span>ເມືອງ</span>
            </button>
          </div>
          <button
            type="button"
            class="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 cursor-pointer"
            @click.stop="openEmployees(data)"
          >
            <UiIcon name="mdi-account-group-outline" size="15" />
            <span>ສະມາຊິກ / ພະນັກງານ</span>
          </button>
        </div>
      </article>
    </div>

    <UiEmployeeManagerModal
      v-model="empModal"
      :entity-id="empEntityId"
      :entity-title="empEntityTitle"
      level="0"
      table-name="ແຂວງ"
      :can-manage="canManage"
    />
  </div>
</template>
