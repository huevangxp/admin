<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const router = useRouter()
const ministryStore = useMinistryStore()
const toast = useToast()
const { formatDate } = useDateFormat()

const deleteAdminDialog = ref(false)
const search = ref('')
const aid = ref<string | number>('')

const headers: DataTableHeader[] = [
  {
    title: 'ລ/ດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຊື່ກະຊວງ', key: 'ministry_title' },
  { title: 'ຊື່', key: 'user_name' },
  { title: 'ສະຖານະ', key: 'role' },
  { title: 'ວັນທີສ້າງ', key: 'createdAt' },
  { title: 'ຈັດການ', key: 'actions', sortable: false },
]

const ministry = computed(() => ministryStore.ministry)

onMounted(() => {
  ministryStore.getMinistry()
})

function openDelete(id: string | number) {
  aid.value = id
  deleteAdminDialog.value = true
}

async function deleteData() {
  await ministryStore.deleteMinistry(aid.value)
  deleteAdminDialog.value = false
  toast.success('ລຶບສຳເລັດ')
  await ministryStore.getMinistry()
}
</script>

<template>
  <div class="space-y-6">
    <h1 class="mt-4 text-2xl font-bold text-slate-800">
      ຈັດການຂໍ້ມູນ admin ຂອງກະຊວງ
    </h1>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-md">
        <input
          v-model="search"
          type="text"
          placeholder="ຄົ້ນຫາ admin ຂອງກະຊວງ"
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
        <NuxtLink to="/dashboard/adminMinistry/create" class="tw-btn-outline">
          ສ້າງ admin ຂອງກະຊວງ
        </NuxtLink>
      </div>
    </div>

    <UiDataTable
      :headers="headers"
      :items="ministry?.rows || []"
      :items-per-page="5"
      :search="search"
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
        <span v-if="item?.role === 'ministry_admin'" class="text-slate-700">
          admin ບໍລິຫານກະຊວງ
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
            @click.stop="openDelete(item.id)"
          >
            <UiIcon name="mdi-delete" size="18" />
          </button>
          <button
            type="button"
            class="tw-btn-icon text-primary hover:bg-primary/10"
            @click.stop="router.push(`/dashboard/adminMinistry/update/${item.id}`)"
          >
            <UiIcon name="mdi-account-edit" size="18" />
          </button>
        </div>
      </template>
    </UiDataTable>

    <!-- delete data admin ministry -->
    <UiModal v-model="deleteAdminDialog" max-width="500px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ລຶບຂະແໜງ
      </div>
      <div class="px-6 py-6 text-center text-slate-800">
        ທ່ານຕ້ອງການລືບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="deleteAdminDialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteData">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>
  </div>
</template>
