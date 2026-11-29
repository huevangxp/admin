<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const api = useApi()
const route = useRoute()
const router = useRouter()

const userId = useCookie<string | null>('userId')

const dataPrepare = ref<Record<string, any>[]>([])
const expanded = ref<any[]>([])
const search = ref('')
const loading = ref(false)

const dessertHeaders: DataTableHeader[] = [
  {
    title: 'ລ/ດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຮູບ', key: 'profile' },
  { title: 'ຊື່', key: 'name' },
  { title: 'ນາມສະກຸມ', key: 'last_name' },
  { title: 'ເບີ', key: 'phone' },
  { title: 'ຕຳແໜງ', key: 'position' },
  { title: 'ປະຫັວດ', key: 'details' },
]

const id = computed(() => route.params.id as string)

function moveCreate(_event: Event, { item }: { item: Record<string, any> }) {
  try {
    router.push(`/ministry/department/create/data?id=${id.value}&mId=${item.id}`)
  }
  catch (error) {
    console.error(error)
  }
}

async function getData() {
  loading.value = true
  try {
    const res = await api.get<Record<string, any>[]>(
      `/get-all-member?status=0&userId=${userId.value}`,
    )
    dataPrepare.value = res ?? []
  }
  catch (error) {
    console.error(error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  getData()
})
</script>

<template>
  <div class="w-full space-y-6 p-4 md:p-6">
    <h1 class="text-2xl font-bold text-slate-800">ຂໍ້ມູນສະມາຊິກທັງໜົດ</h1>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-sm">
        <input
          id="id"
          v-model="search"
          type="text"
          name="ຄົ້ນຫາ"
          placeholder="ຄົ້ນຫາ"
          class="tw-input pr-10"
        >
        <span class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">
          <UiIcon name="mdi-magnify" size="18" />
        </span>
      </div>

      <button type="button" class="tw-btn-danger-outline" @click="router.back()">
        ຍົກເລິກ
      </button>
    </div>

    <UiDataTable
      v-model:expanded="expanded"
      :headers="dessertHeaders"
      :items="dataPrepare"
      :loading="loading"
      item-key="id"
      :search="search"
      no-data-text="ຍັງບໍ່ມີຂໍ້ມູນ"
      @click:row="moveCreate"
    >
      <template #no-data>
        <span class="text-base font-medium text-red-600">ຍັງບໍ່ມີຂໍ້ມູນ</span>
      </template>

      <template #item.idx="{ index }">
        <span>{{ index + 1 }}</span>
      </template>

      <template #item.profile="{ item }">
        <img
          :src="item.profile || '/logo.png'"
          alt="alt"
          class="h-14 w-14 rounded-full border border-slate-200 object-cover"
        >
      </template>
    </UiDataTable>
  </div>
</template>
