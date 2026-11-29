<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const api = useApi()
const route = useRoute()
const router = useRouter()

const title = useCookie<string | null>('title')
const role = useCookie<string | null>('role')
const expanded = ref<any[]>([])
const dialog = ref(false)
const titleName = ref('')
const search = ref('')
const provinceDepartment = ref<{ rows?: any[] }>({})

const dessertHeaders: DataTableHeader[] = [
  {
    title: 'ລະຫັດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຊື່ພະແນກ', key: 'title' },
  { title: 'ຈັດການ', key: 'actions' },
  { title: 'ຈັດການສະມາຊິກ', key: 'employee' },
]

const id = computed(() => route.params.id)

async function fetchDepartment() {
  try {
    const res = await api.get<{ rows?: any[] }>(`/rarul_department/${id.value}`)
    provinceDepartment.value = res ?? {}
  }
  catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  fetchDepartment()
})

function moveTodepartmentType(_event: Event, { item }: { item: any }) {
  router.push(`/rural/department/departmentType/data?id=${item.id}&pid=${item.pid}`)
}

async function createRuralDepartment() {
  const payload = {
    title: titleName.value,
    province_id: id.value,
  }
  try {
    await api.post('/rarul_department', payload)
    dialog.value = false
    await fetchDepartment()
  }
  catch (error) {
    console.error(error)
  }
}
</script>

<template>
  <div class="space-y-6 p-4 sm:p-6">
    <h1 class="text-2xl font-bold text-slate-800">
      ຈັດການຂໍ້ມູນພະແນກ
      <span class="border-b border-slate-900 text-primary">
        {{ title }}
      </span>
    </h1>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-sm">
        <input
          id="id"
          v-model="search"
          type="text"
          name="search"
          placeholder="search"
          class="tw-input pr-10"
        >
        <span class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">
          <UiIcon name="mdi-magnify" size="18" />
        </span>
      </div>

      <div class="flex justify-end">
        <button type="button" class="tw-btn-danger" @click="router.back()">
          ຍົກເລິກ
        </button>
      </div>
    </div>

    <UiDataTable
      v-model:expanded="expanded"
      :headers="dessertHeaders"
      :items="provinceDepartment?.rows ?? []"
      item-key="id"
      :search="search"
      @click:row="moveTodepartmentType"
    >
      <template #item.idx="{ index }">
        <div>{{ index + 1 }}</div>
      </template>
    </UiDataTable>

    <UiModal v-model="dialog" max-width="500px">
      <div class="bg-red-600 px-5 py-3.5 text-base font-semibold text-white">
        ສ້າງພະແນກ
      </div>
      <div class="p-5">
        <label class="tw-label">ຊື່ພະແນກ</label>
        <input
          v-model="titleName"
          type="text"
          class="tw-input"
          placeholder="ຊື່ພະແນກ"
        >
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="dialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="createRuralDepartment">
          ສ້າງພະແນກ
        </button>
      </div>
    </UiModal>
  </div>
</template>
