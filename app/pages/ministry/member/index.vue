<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const api = useApi()
const toast = useToast()
const router = useRouter()

const title = useCookie<string | null>('title')
const id = useCookie<string | null>('userId')

const deleteDialog = ref(false)
const expanded = ref<any[]>([])
const doId = ref<string | number>('')
const search = ref('')
const dataPrepare = ref<Record<string, any>[]>([])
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
  { title: 'ສະຖະນາ', key: 'status' },
  { title: 'ປະຫັວດ', key: 'details' },
  { title: 'ຈັດການ', key: 'actions' },
]

async function deleteDO() {
  try {
    await api.delete(`/delete-member-prepare/${doId.value}`)
    deleteDialog.value = false
    toast.success('ລືບຂໍ້ມູນສຳເລັດ')
    await getData()
  }
  catch {
    toast.error('ບໍ່ສຳມາດລຶບໄດ້')
  }
}

async function getData() {
  loading.value = true
  try {
    const res = await api.get<Record<string, any>[]>(
      `/get-all-member?status=0&userId=${id.value}`,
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

function deleteData(itemId: string | number) {
  doId.value = itemId
  deleteDialog.value = true
}

onMounted(() => {
  getData()
})
</script>

<template>
  <div class="w-full space-y-6 p-4 md:p-6">
    <h1 class="text-2xl font-bold text-slate-800">
      ຈັດການຂໍ້ມູນສະມາຊິກທັງໜົດ
      <span class="border-b-2 border-slate-900 pb-0.5 text-primary">
        {{ title }}
      </span>
    </h1>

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

      <div class="flex flex-wrap items-center justify-end gap-2">
        <NuxtLink to="/ministry/member/create" class="tw-btn-outline">
          ສ້າງສະມາຊິກ
        </NuxtLink>
        <NuxtLink
          to="/ministry/member/oldMember"
          class="tw-btn bg-pink-600 text-white shadow-xs hover:bg-pink-700"
        >
          ເບີ່ງສະມາຊິກເກົ່າ
        </NuxtLink>
      </div>
    </div>

    <UiDataTable
      v-model:expanded="expanded"
      :headers="dessertHeaders"
      :items="dataPrepare"
      :loading="loading"
      item-key="id"
      :search="search"
      no-data-text="ຍັງບໍ່ມີຂໍ້ມູນ"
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

      <template #item.actions="{ item }">
        <div class="flex items-center gap-1">
          <UiTooltip text="ລືບຂໍ້ມູນ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-red-600 hover:bg-red-50"
              @click.stop="deleteData(item.id)"
            >
              <UiIcon name="mdi-delete" size="18" />
            </button>
          </UiTooltip>
          <UiTooltip text="ແກ້ໄຂຂໍ້ມູນ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-emerald-600 hover:bg-emerald-50"
              @click.stop="router.push(`/ministry/member/update/${item.id}`)"
            >
              <UiIcon name="mdi-pencil" size="18" />
            </button>
          </UiTooltip>
        </div>
      </template>

      <template #item.status="{ item }">
        <span v-if="item.status === '0'" class="font-semibold text-primary">ໃໜ່</span>
        <span v-else class="font-semibold text-red-600">ເກົ່າ</span>
      </template>
    </UiDataTable>

    <!-- Delete Confirmation Modal -->
    <UiModal v-model="deleteDialog" max-width="500px" :persistent="true">
      <div class="bg-primary px-6 py-4 text-lg font-semibold text-white">
        ລຶບຂໍ້ມູນ
      </div>
      <div class="px-6 py-8 text-center text-slate-800">
        ທ່ານຕ້ອງການລຶບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="deleteDialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteDO">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>
  </div>
</template>
