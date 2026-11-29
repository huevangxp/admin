<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const api = useApi()
const router = useRouter()
const toast = useToast()

const deleteDialog = ref(false)
const expanded = ref<any[]>([])
const dialog = ref(false)
const dialogUpdateDO = ref(false)
const eid = ref('')
const mData = ref<Record<string, any>>({})
const role = useCookie<string | null>('role')
const title = useCookie<string | null>('title')
const id = useCookie<string | null>('userId')
const doId = ref<string | number>('')
const search = ref('')
const dataPrepare = ref<any[]>([])
const department_organization_title = ref('')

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

async function getData() {
  try {
    const res = await api.get<any[]>(`/get-all-member?status=0&userId=${id.value}`)
    dataPrepare.value = Array.isArray(res) ? res : []
  }
  catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  getData()
})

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

function deleteData(itemId: string | number) {
  doId.value = itemId
  deleteDialog.value = true
}
</script>

<template>
  <div class="space-y-6 p-4 sm:p-6">
    <h1 class="text-2xl font-bold text-slate-800">ຈັດການຂໍ້ມູນສະມາຊິກທັງໜົດ</h1>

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
        <NuxtLink to="/rural/member/create" class="tw-btn-outline">
          ສ້າງສະມາຊິກ
        </NuxtLink>
        <NuxtLink
          to="/rural/member/oldMember"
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
      item-key="id"
      :search="search"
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
          alt="profile"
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
              class="tw-btn-icon text-green-600 hover:bg-green-50"
              @click.stop="router.push(`/rural/member/update/${item.id}`)"
            >
              <UiIcon name="mdi-pencil" size="18" />
            </button>
          </UiTooltip>
        </div>
      </template>

      <template #item.status="{ item }">
        <span v-if="item.status === '0'" class="font-medium text-primary">ໃໜ່</span>
        <span v-else class="font-medium text-red-600">ເກົ່າ</span>
      </template>
    </UiDataTable>

    <!-- delete department do -->
    <UiModal v-model="deleteDialog" max-width="500px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ລຶບຂໍ້ມູນ
      </div>
      <div class="px-5 py-6 text-center text-slate-800">
        ທ່ານຕ້ອງການລຶບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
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
