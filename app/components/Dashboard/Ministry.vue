<script setup lang="ts">
const api = useApi()
const userStore = useUserStore()
const toast = useToast()

const allMinistry = ref<any[]>([])
const allDepartment = ref<any[]>([])
const allEmployee = ref<any[]>([])
const allDepartmentOga = ref<any[]>([])
const search = ref('')
const exportFileName = `ລາຍງານກະຊວງ_${new Date().toISOString().slice(0, 10)}.xls`

function exportRows() {
  return filteredListing.value.map((item, idx) => ({
    ລຳດັບ: idx + 1,
    ຊື່ສໍານັກງານອົງການ: item.name,
    ຈໍານວນກົມ: item.children.pdoCount,
    ຈໍານວນພະແນກ: item.children.departmentCounting,
  }))
}

function onExportFinish() {
  toast.success('ດາວໂຫຼດຂໍ້ມູນເຂົ້າ excel ສຳເລັດແລ້ວ...')
}

const listing = computed(() => {
  return allMinistry.value.map((el) => {
    const pdoCount = allDepartmentOga.value.filter(e => e.ministry_id === el.id)
    const departmentCounting = allDepartment.value.filter(
      e => pdoCount.some(pdoEl => pdoEl.id === e.department_organization_id),
    )

    return {
      name: el.ministry_title,
      id: el.id,
      children: {
        pdoCount: pdoCount.length,
        departmentCounting: departmentCounting.length,
      },
    }
  })
})

const filteredListing = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return listing.value
  return listing.value.filter(item => String(item.name || '').toLowerCase().includes(q))
})

const totalPdo = computed(() => listing.value.reduce((sum, e) => sum + e.children.pdoCount, 0))
const totalDept = computed(() => listing.value.reduce((sum, e) => sum + e.children.departmentCounting, 0))

async function getMinistry() {
  const [ministries, departments, employees, departmentOgas] = await Promise.all([
    api.get<any[]>('/ministry'),
    api.get<any[]>('/department'),
    api.get<any[]>('/employee-report'),
    api.get<any[]>('/departmentOga'),
  ])
  allMinistry.value = ministries || []
  allDepartment.value = departments || []
  allEmployee.value = employees || []
  allDepartmentOga.value = departmentOgas || []
}

onMounted(() => {
  getMinistry()
  userStore.getAdmin()
})
</script>

<template>
  <div class="space-y-6">
    <!-- KPI Summary Cards -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div class="tw-card flex items-center gap-4 p-5">
        <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
          <UiIcon name="mdi-bank" size="26" />
        </div>
        <div>
          <p class="text-xs font-medium text-slate-500">ຈຳນວນກະຊວງ / ອົງການ</p>
          <p class="mt-0.5 text-2xl font-bold text-slate-900">{{ listing.length }}</p>
        </div>
      </div>

      <div class="tw-card flex items-center gap-4 p-5">
        <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
          <UiIcon name="mdi-office-building-outline" size="26" />
        </div>
        <div>
          <p class="text-xs font-medium text-slate-500">ຈຳນວນກົມທັງໝົດ</p>
          <p class="mt-0.5 text-2xl font-bold text-slate-900">{{ totalPdo }}</p>
        </div>
      </div>

      <div class="tw-card flex items-center gap-4 p-5">
        <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <UiIcon name="mdi-sitemap-outline" size="26" />
        </div>
        <div>
          <p class="text-xs font-medium text-slate-500">ຈຳນວນພະແນກທັງໝົດ</p>
          <p class="mt-0.5 text-2xl font-bold text-slate-900">{{ totalDept }}</p>
        </div>
      </div>
    </div>

    <!-- Modern Table Card -->
    <div class="tw-card overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <h2 class="text-base font-bold text-slate-800">ສະຖິຕິຂັ້ນກະຊວງ</h2>
        <div class="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <div class="relative flex-1 sm:w-72 sm:flex-none">
            <UiIcon name="mdi-magnify" size="18" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <input v-model="search" type="text" placeholder="ຄົ້ນຫາກະຊວງ..." class="tw-input pl-9">
          </div>
          <DownloadExcel
            header="ສະຖິຕິຂັ້ນກະຊວງ"
            worksheet="ກະຊວງ"
            :fetch="exportRows"
            :name="exportFileName"
            :before-finish="onExportFinish"
          >
            <button type="button" class="tw-btn-outline">
              <UiIcon name="mdi-microsoft-excel" size="18" />
              <span>Export Excel</span>
            </button>
          </DownloadExcel>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-200 text-sm">
          <thead class="bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th class="px-4 py-3.5 text-left w-16">ລ/ດ</th>
              <th class="px-4 py-3.5 text-left">ຊື່ສໍານັກງານອົງການ</th>
              <th class="px-4 py-3.5 text-center w-36">ຈໍານວນກົມ</th>
              <th class="px-4 py-3.5 text-center w-36">ຈໍານວນພະແນກ</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 bg-white">
            <tr v-for="(item, index) in filteredListing" :key="item.id || index" class="transition hover:bg-teal-50/30">
              <td class="px-4 py-3 text-slate-500">{{ index + 1 }}</td>
              <td class="px-4 py-3 font-medium text-slate-800">{{ item.name }}</td>
              <td class="px-4 py-3 text-center">
                <span class="inline-flex min-w-8 justify-center rounded-lg bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
                  {{ item.children.pdoCount }}
                </span>
              </td>
              <td class="px-4 py-3 text-center">
                <span class="inline-flex min-w-8 justify-center rounded-lg bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  {{ item.children.departmentCounting }}
                </span>
              </td>
            </tr>
            <tr class="bg-slate-50 font-bold text-slate-900">
              <td class="px-4 py-3.5" />
              <td class="px-4 py-3.5 text-right">ລວມທັງໝົດ</td>
              <td class="px-4 py-3.5 text-center text-sky-700">{{ totalPdo }}</td>
              <td class="px-4 py-3.5 text-center text-amber-700">{{ totalDept }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
