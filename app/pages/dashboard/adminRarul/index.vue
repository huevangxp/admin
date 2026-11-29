<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const router = useRouter()
const api = useApi()
const toast = useToast()
const provinceStore = useProvinceStore()
const { formatDate } = useDateFormat()

const search = ref('')
const openDeleteEmData = ref(false)
const rid = ref<string | number>('')

const headers: DataTableHeader[] = [
  {
    title: 'ລ/ດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຊື່', key: 'user_name' },
  { title: 'ສິດ', key: 'role' },
  { title: 'ພະແນກ', key: 'title' },
  { title: 'ແຂວງພະແນກ', key: 'province_title' },
  { title: 'ວັນທີສ້າງ', key: 'createdAt' },
  { title: 'ຈັດການ', key: 'actions', sortable: false },
]

const department = computed(() => provinceStore.department)

onMounted(() => {
  provinceStore.getDepartment()
})

function openDeleteEm(id: string | number) {
  rid.value = id
  openDeleteEmData.value = true
}

async function deleteEmData() {
  try {
    await api.delete(`/delete-rural/${rid.value}`)
    openDeleteEmData.value = false
    toast.success('ສຳເລັດ')
    await provinceStore.getDepartment()
  }
  catch {
    toast.error('ບໍ່ສຳເລັດ')
  }
}
</script>

<template>
  <div class="space-y-6">
    <h1 class="mt-4 text-2xl font-bold text-slate-800">
      ຈັດການຂໍ້ມູນ admin ຂອງທ້ອງຖີ່ນ
    </h1>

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
      <div class="flex items-center justify-end gap-3">
        <button type="button" class="tw-btn-danger" @click="router.back()">
          ຍົກເລິກ
        </button>
        <NuxtLink to="/dashboard/adminRarul/create" class="tw-btn-outline">
          ສ້າງ admin ຂອງທ້ອງຖີ່ນ
        </NuxtLink>
      </div>
    </div>

    <UiDataTable
      :headers="headers"
      :items="department?.rows || []"
      :search="search"
      :items-per-page="5"
    >
      <template #item.profile="{ item }">
        <img
          :src="item?.profile || '/logo.png'"
          alt="profile"
          class="h-14 w-14 rounded-full border border-slate-200 object-cover"
        >
      </template>
      <template #item.idx="{ index }">
        {{ index + 1 }}
      </template>
      <template #item.role="{ item }">
        <span v-if="item.role === 'rural_admin'" class="text-slate-700">
          admin ບໍລິຫານຂອງພະແນກຂັ້ນທ້ອງຖີ່ນ
        </span>
      </template>
      <template #item.createdAt="{ item }">
        {{ formatDate(item.createdAt) }}
      </template>
      <template #item.actions="{ item }">
        <div class="flex items-center gap-1">
          <button
            type="button"
            class="tw-btn-icon text-red-600 hover:bg-red-50"
            @click.stop="openDeleteEm(item.id)"
          >
            <UiIcon name="mdi-delete" size="18" />
          </button>
          <button
            type="button"
            class="tw-btn-icon text-primary hover:bg-primary/10"
            @click.stop="router.push(`/dashboard/adminRarul/update/${item.id}`)"
          >
            <UiIcon name="mdi-account-edit" size="18" />
          </button>
        </div>
      </template>
    </UiDataTable>

    <!-- delete admin Rural -->
    <UiModal v-model="openDeleteEmData" max-width="500px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ລຶບຂໍ້ມູນ
      </div>
      <div class="px-6 py-6 text-center text-slate-800">
        ທ່ານຕ້ອງການລຶບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="openDeleteEmData = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteEmData">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>
  </div>
</template>
