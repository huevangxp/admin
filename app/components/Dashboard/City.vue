<script setup lang="ts">
const api = useApi()
const userStore = useUserStore()
const toast = useToast()

const allCity = ref<any[]>([])
const allProvince = ref<any[]>([])
const allOffices = ref<any[]>([])
const allUnits = ref<any[]>([])
const allEmployee = ref<any[]>([])
const search = ref('')
const exportFileName = `ລາຍງານເມືອງ_${new Date().toISOString().slice(0, 10)}.xls`

function exportRows() {
  const rows: Record<string, any>[] = []
  filteredListing.value.forEach((item, idx) => {
    item.district.forEach((d) => {
      rows.push({
        ລຳດັບ: idx + 1,
        ແຂວງ: item.province,
        ເມືອງ: d.city_title,
        ຈໍານວນຫ້ອງການເມືອງ: d.office,
        ຈໍານວນຂະໜ່ວຍງານ: d.unit,
      })
    })
  })
  return rows
}

function onExportFinish() {
  toast.success('ດາວໂຫຼດຂໍ້ມູນເຂົ້າ excel ສຳເລັດແລ້ວ...')
}

const listing = computed(() => {
  return allProvince.value.map((el) => {
    const filterDistrict = allCity.value.filter(e => e.province_id == el.id)
    const district = filterDistrict.map((item) => {
      const offices = allOffices.value.filter(e => e.city_id == item.id)
      const unit = allUnits.value.filter(e => offices.some(pdoEl => pdoEl.id === e.office_id))
      return {
        city_title: item.title,
        office: offices.length,
        unit: unit.length,
      }
    })

    return {
      province: el.province_title,
      district,
    }
  })
})

const filteredListing = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return listing.value
  return listing.value.filter(
    item =>
      String(item.province || '').toLowerCase().includes(q)
      || item.district.some(d => String(d.city_title || '').toLowerCase().includes(q)),
  )
})

const totalUnits = computed(() => {
  return allOffices.value.reduce((sum, el) => {
    const unitCount = allUnits.value.filter(u => u.office_id == el.id).length
    return sum + unitCount
  }, 0)
})

async function getData() {
  const [provinces, cities, offices, units, employees] = await Promise.all([
    api.get<any[]>('/reports-provinces'),
    api.get<any[]>('/reports-city'),
    api.get<any[]>('/reports-offices'),
    api.get<any[]>('/reports-units'),
    api.get<any[]>('/employee-report'),
  ])
  allProvince.value = provinces || []
  allCity.value = cities || []
  allOffices.value = offices || []
  allUnits.value = units || []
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
          <UiIcon name="mdi-home-city-outline" size="26" />
        </div>
        <div>
          <p class="text-xs font-medium text-slate-500">ຈຳນວນເມືອງທັງໝົດ</p>
          <p class="mt-0.5 text-2xl font-bold text-slate-900">{{ allCity.length }}</p>
        </div>
      </div>

      <div class="tw-card flex items-center gap-4 p-5">
        <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
          <UiIcon name="mdi-office-building-marker-outline" size="26" />
        </div>
        <div>
          <p class="text-xs font-medium text-slate-500">ຈຳນວນຫ້ອງການເມືອງ</p>
          <p class="mt-0.5 text-2xl font-bold text-slate-900">{{ allOffices.length }}</p>
        </div>
      </div>

      <div class="tw-card flex items-center gap-4 p-5">
        <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <UiIcon name="mdi-lan" size="26" />
        </div>
        <div>
          <p class="text-xs font-medium text-slate-500">ຈຳນວນຂະໜ່ວຍງານ</p>
          <p class="mt-0.5 text-2xl font-bold text-slate-900">{{ totalUnits }}</p>
        </div>
      </div>
    </div>

    <!-- Modern Table Card -->
    <div class="tw-card overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <h2 class="text-base font-bold text-slate-800">ສະຖິຕິຂັ້ນເມືອງ</h2>
        <div class="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <div class="relative flex-1 sm:w-72 sm:flex-none">
            <UiIcon name="mdi-magnify" size="18" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <input v-model="search" type="text" placeholder="ຄົ້ນຫາແຂວງ ຫຼື ເມືອງ..." class="tw-input pl-9">
          </div>
          <DownloadExcel
            header="ສະຖິຕິຂັ້ນເມືອງ"
            worksheet="ເມືອງ"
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
              <th class="px-4 py-3.5 text-left">ແຂວງ</th>
              <th class="px-4 py-3.5 text-left">ເມືອງ</th>
              <th class="px-4 py-3.5 text-center w-40">ຈໍານວນຫ້ອງການເມືອງ</th>
              <th class="px-4 py-3.5 text-center w-40">ຈໍານວນຂະໜ່ວຍງານ</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 bg-white">
            <tr v-for="(item, index) in filteredListing" :key="index" class="transition hover:bg-teal-50/30">
              <td class="px-4 py-3 text-slate-500 align-top">{{ index + 1 }}</td>
              <td class="px-4 py-3 font-semibold text-slate-800 align-top">{{ item.province }}</td>
              <td class="px-4 py-3">
                <div v-for="(data, dIdx) in item.district" :key="dIdx" class="py-1 text-slate-700">
                  {{ data.city_title }}
                </div>
              </td>
              <td class="px-4 py-3 text-center">
                <div v-for="(data, dIdx) in item.district" :key="dIdx" class="py-1">
                  <span class="inline-flex min-w-7 justify-center rounded-md bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-700">
                    {{ data.office }}
                  </span>
                </div>
              </td>
              <td class="px-4 py-3 text-center">
                <div v-for="(data, dIdx) in item.district" :key="dIdx" class="py-1">
                  <span class="inline-flex min-w-7 justify-center rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">
                    {{ data.unit }}
                  </span>
                </div>
              </td>
            </tr>
            <tr class="bg-slate-50 font-bold text-slate-900">
              <td class="px-4 py-3.5" />
              <td class="px-4 py-3.5 text-right">ລວມທັງໝົດ</td>
              <td class="px-4 py-3.5 text-teal-700">{{ allCity.length }} ເມືອງ</td>
              <td class="px-4 py-3.5 text-center text-violet-700">{{ allOffices.length }}</td>
              <td class="px-4 py-3.5 text-center text-rose-700">{{ totalUnits }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
