<script setup lang="ts">
const api = useApi()
const userStore = useUserStore()
const toast = useToast()

const allEmployee = ref<any[]>([])
const allProvince = ref<any[]>([])
const allPtm = ref<any[]>([])
const allSector = ref<any[]>([])
const search = ref('')
const exportFileName = `ລາຍງານແຂວງ_${new Date().toISOString().slice(0, 10)}.xls`

function exportRows() {
  return filteredListing.value.map((item, idx) => ({
    ລຳດັບ: idx + 1,
    ຊື່ແຂວງ: item.province,
    ຈໍານວນພະແນກ: item.children.ptCount,
    ຈໍານວນຂະແໜງ: item.children.departmentCounting,
  }))
}

function onExportFinish() {
  toast.success('ດາວໂຫຼດຂໍ້ມູນເຂົ້າ excel ສຳເລັດແລ້ວ...')
}

const listing = computed(() => {
  return allProvince.value.map((el) => {
    const ptCount = allPtm.value.filter(e => e.province_id == el.id)
    const departmentCounting = allSector.value.filter(
      e => ptCount.some(pdoEl => pdoEl.id === e.rarul_department_id),
    )

    return {
      province: el.province_title,
      id: el.id,
      children: {
        ptCount: ptCount.length,
        departmentCounting: departmentCounting.length,
      },
    }
  })
})

const filteredListing = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return listing.value
  return listing.value.filter(item => String(item.province || '').toLowerCase().includes(q))
})

const totalPt = computed(() => listing.value.reduce((sum, e) => sum + e.children.ptCount, 0))
const totalSector = computed(() => listing.value.reduce((sum, e) => sum + e.children.departmentCounting, 0))

async function getData() {
  const [sectors, provinces, ptm, employees] = await Promise.all([
    api.get<any[]>('/reports-sector'),
    api.get<any[]>('/reports-provinces'),
    api.get<any[]>('/reports-provinces-department'),
    api.get<any[]>('/employee-report'),
  ])
  allSector.value = sectors || []
  allProvince.value = provinces || []
  allPtm.value = ptm || []
  allEmployee.value = employees || []
}

onMounted(() => {
  userStore.getAdmin()
  getData()
})
</script>

<template>
  <div class="space-y-6">
    <!-- KPI Summary Cards -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div class="tw-card flex items-center gap-4 p-5">
        <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
          <UiIcon name="mdi-map-marker-radius-outline" size="26" />
        </div>
        <div>
          <p class="text-xs font-medium text-slate-500">ຈຳນວນແຂວງ / ນະຄອນຫຼວງ</p>
          <p class="mt-0.5 text-2xl font-bold text-slate-900">{{ listing.length }}</p>
        </div>
      </div>

      <div class="tw-card flex items-center gap-4 p-5">
        <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <UiIcon name="mdi-domain" size="26" />
        </div>
        <div>
          <p class="text-xs font-medium text-slate-500">ຈຳນວນພະແນກທັງໝົດ</p>
          <p class="mt-0.5 text-2xl font-bold text-slate-900">{{ totalPt }}</p>
        </div>
      </div>

      <div class="tw-card flex items-center gap-4 p-5">
        <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <UiIcon name="mdi-file-tree-outline" size="26" />
        </div>
        <div>
          <p class="text-xs font-medium text-slate-500">ຈຳນວນຂະແໜງທັງໝົດ</p>
          <p class="mt-0.5 text-2xl font-bold text-slate-900">{{ totalSector }}</p>
        </div>
      </div>
    </div>

    <!-- Modern Table Card -->
    <div class="tw-card overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <h2 class="text-base font-bold text-slate-800">ສະຖິຕິຂັ້ນແຂວງ</h2>
        <div class="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <div class="relative flex-1 sm:w-72 sm:flex-none">
            <UiIcon name="mdi-magnify" size="18" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <input v-model="search" type="text" placeholder="ຄົ້ນຫາແຂວງ..." class="tw-input pl-9">
          </div>
          <DownloadExcel
            header="ສະຖິຕິຂັ້ນແຂວງ"
            worksheet="ແຂວງ"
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
              <th class="px-4 py-3.5 text-left">ຊື່ແຂວງ, ນະຄອນຫຼວງ</th>
              <th class="px-4 py-3.5 text-center w-36">ຈໍານວນພະແນກ</th>
              <th class="px-4 py-3.5 text-center w-36">ຈໍານວນຂະແໜງ</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 bg-white">
            <tr v-for="(item, index) in filteredListing" :key="item.id || index" class="transition hover:bg-teal-50/30">
              <td class="px-4 py-3 text-slate-500">{{ index + 1 }}</td>
              <td class="px-4 py-3 font-medium text-slate-800">{{ item.province }}</td>
              <td class="px-4 py-3 text-center">
                <span class="inline-flex min-w-8 justify-center rounded-lg bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {{ item.children.ptCount }}
                </span>
              </td>
              <td class="px-4 py-3 text-center">
                <span class="inline-flex min-w-8 justify-center rounded-lg bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {{ item.children.departmentCounting }}
                </span>
              </td>
            </tr>
            <tr class="bg-slate-50 font-bold text-slate-900">
              <td class="px-4 py-3.5" />
              <td class="px-4 py-3.5 text-right">ລວມທັງໝົດ</td>
              <td class="px-4 py-3.5 text-center text-indigo-700">{{ totalPt }}</td>
              <td class="px-4 py-3.5 text-center text-emerald-700">{{ totalSector }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
