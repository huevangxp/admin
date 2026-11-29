<template>
  <div class="space-y-6">
    <UiPageHeader
      :title="`ຈັດການຂໍ້ມູນ admin ຂອງທ້ອງຖີ່ນ (${department?.count ?? 0} ຄົນ)`"
      subtitle="Provincial Administration Report"
      icon="mdi-file-chart-outline"
      :breadcrumbs="[{ label: 'ລາຍງານ' }, { label: 'ແຂວງ' }]"
    />

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-md">
        <input
          v-model="search"
          type="text"
          placeholder="ຄົ້ນຫາ admin ທ້ອງຖີ່ນ"
          class="tw-input pr-10"
        >
        <span class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">
          <UiIcon name="mdi-magnify" size="18" />
        </span>
      </div>

      <div class="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          class="tw-btn-danger"
          @click="router.back()"
        >
          ຍົກເລິກ
        </button>

        <DownloadExcel
          class="download"
          :header="eHeaders"
          worksheet="ລາຍງານ"
          :fetch="download"
          :name="title"
          :before-finish="finishDownload"
        >
          <button type="button" class="tw-btn-primary">
            <UiIcon name="mdi-download" size="16" />
            ດາວໂຫຼດ Excel
          </button>
        </DownloadExcel>
      </div>
    </div>

    <UiDataTable
      :headers="headers"
      plain-header
      :items="department?.rows || []"
      :search="search"
      :items-per-page="10"
    >
      <template #item.profile="{ item }">
        <div class="h-14 w-14 overflow-hidden rounded-full bg-red-500 flex items-center justify-center">
          <img
            v-if="item?.profile"
            :src="item.profile"
            alt="profile"
            class="h-full w-full object-cover"
          >
        </div>
      </template>

      <template #item.idx="{ index }">
        <div>
          {{ index + 1 }}
        </div>
      </template>

      <template #item.role="{ item }">
        <div>
          <span v-if="item.role === 'rural_admin'">admin ບໍລິຫານຂອງພະແນກຂັ້ນທ້ອງຖີ່ນ</span>
        </div>
      </template>

      <template #item.createdAt="{ item }">
        <div>
          {{ formatDate(item.createdAt) }}
        </div>
      </template>
    </UiDataTable>
  </div>
</template>

<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const router = useRouter()
const toast = useToast()
const { formatDate } = useDateFormat()
const provinceStore = useProvinceStore()

const search = ref('')
const eHeaders = 'ລາຍງານ'
const title =
  'ລາຍງານ' +
  new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .substring(0, 10) +
  '.xls'

const headers: DataTableHeader[] = [
  {
    title: 'ລ/ດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຊື່', key: 'user_name' },
  { title: 'ສິດ', key: 'role' },
  { title: 'ຈັດການພະແນກ', key: 'title' },
  { title: 'ວັນທີສ້າງ', key: 'createdAt' },
  { title: 'ຈັດການ', key: 'actions', sortable: false },
]

const department = computed(() => provinceStore.department)

onMounted(() => {
  provinceStore.getDepartment()
})

function download() {
  try {
    const list: Record<string, any>[] = []
    const rows = department.value?.rows || []
    for (let i = 0; i < rows.length; i++) {
      const el = rows[i]
      const index = i + 1
      const obj = {
        idx: index,
        name: el.user_name,
        role: el.role,
        date: formatDate(el.createdAt),
      }
      list.push(obj)
    }
    return list
  }
  catch (error) {
    console.log(error)
  }
}

function finishDownload() {
  toast.success('ດາວໂຫຼດຂໍ້ມູນເຂົ້າ excel ສຳເລັດແລ້ວ...')
}
</script>
