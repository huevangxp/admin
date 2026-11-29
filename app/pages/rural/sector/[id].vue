<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const api = useApi()
const route = useRoute()
const router = useRouter()
const toast = useToast()

const role = useCookie<string | null>('role')
const sector_title = ref('')
const deleteEmDialog = ref(false)
const dialog = ref(false)
const dialogUpdate = ref(false)
const dataUpdate = ref<Record<string, any>>({})
const loading = ref(false)
const sectorData = ref<any[]>([])
const dataPrepare = ref<any[]>([])
const search = ref('')
const dialogEmployee = ref(false)
const sectorEmployee = ref<any[]>([])
const deleteDialog = ref(false)
const sid = ref<string | number>('')
const currentSectorId = ref<string | number>('')

const headers: DataTableHeader[] = [
  {
    title: 'ລ/ດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  {
    title: 'ຊື້',
    key: 'sector_title',
    align: 'start',
    sortable: false,
  },
  {
    title: '',
    align: 'start',
    sortable: false,
    key: 'actions',
  },
  {
    title: '',
    align: 'start',
    sortable: false,
    key: 'employee',
  },
]

const id = computed(() => route.params.id)

async function getDataAll() {
  try {
    const res = await api.get<any[]>('/get-all-department-prepare?status=sector')
    dataPrepare.value = Array.isArray(res) ? res : []
  }
  catch (err) {
    console.error(err)
  }
}

async function getData() {
  loading.value = true
  try {
    const res = await api.get<any[]>(`/sectorAllById/${id.value}`)
    sectorData.value = Array.isArray(res) ? res : []
  }
  catch (err) {
    console.error(err)
  }
  finally {
    loading.value = false
  }
}

const { selectedDepartment } = useRuralNav()

onMounted(() => {
  getDataAll()
})

watch(
  id,
  (newId) => {
    if (newId) getData()
  },
  { immediate: true },
)

function openDeleteEm(empId: string | number) {
  sid.value = empId
  deleteEmDialog.value = true
}

async function deleteEm() {
  try {
    await api.delete(`/delete-employee/${sid.value}`)
    toast.success('ສຳເລັດ')
    deleteEmDialog.value = false
    const res = await api.get<any[]>(`/employee?id=${currentSectorId.value}&level=3&table_name=ຂະແໜງ`)
    sectorEmployee.value = Array.isArray(res) ? res : []
  }
  catch (err) {
    console.error(err)
  }
}

function updateEm(empId: string | number) {
  router.push(`/rural/sector/update/${empId}`)
}

function openDeleteSector(sectorId: string | number) {
  sid.value = sectorId
  deleteDialog.value = true
}

async function openEmployee(sectorId: string | number) {
  currentSectorId.value = sectorId
  sid.value = sectorId
  try {
    const res = await api.get<any[]>(`/employee?id=${sectorId}&level=3&table_name=ຂະແໜງ`)
    sectorEmployee.value = Array.isArray(res) ? res : []
  }
  catch (err) {
    console.error(err)
  }
  dialogEmployee.value = true
}

function openCreateEmployee(sectorId: string | number) {
  router.push(`/rural/sector/member/${sectorId}`)
}

function showUpdate(data: Record<string, any>) {
  dataUpdate.value = { ...data }
  dialogUpdate.value = true
}

async function updateSector() {
  const payload = {
    sector_title: dataUpdate.value.sector_title,
  }
  try {
    await api.put(`/sector/${dataUpdate.value.id}`, payload)
    dialogUpdate.value = false
    await getData()
  }
  catch {
    toast.error('ບໍ່ສຳເລັດ')
  }
}

async function deleteData() {
  try {
    await api.delete(`/sector/${sid.value}`)
    deleteDialog.value = false
    toast.success('ສຳເລັດ')
    await getData()
  }
  catch (error) {
    console.error(error)
  }
}

async function createSector() {
  if (!sector_title.value) {
    toast.error('ປ້ອນຂໍ້ມູນໃຫ້ຄົບ')
    return
  }
  const payload = {
    sector_title: sector_title.value,
    rarul_department_id: id.value,
  }
  try {
    await api.post('/sector', payload)
    toast.success('ສຳເລັດ')
    dialog.value = false
    sector_title.value = ''
    await getData()
  }
  catch (error) {
    console.error(error)
  }
}
</script>

<template>
  <div class="space-y-5">
    <UiRuralFlowBar active="sector" />
    <UiPageHeader
      :title="selectedDepartment?.title ? `ຈັດການຂະແໜງ — ${selectedDepartment.title}` : 'ຈັດການຂໍ້ມູນຂອງຂະແໜງ'"
      subtitle="Provincial Department Sectors — ຈັດການຂະແໜງ ແລະ ພະນັກງານ"
      icon="mdi-file-tree-outline"
    />

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-sm">
        <input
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

      <div class="flex items-center justify-end gap-2">
        <button type="button" class="tw-btn-danger" @click="router.back()">
          ຍົກເລິກ
        </button>
        <button
          v-if="role === 'rural_admin' || role === 'super_admin'"
          type="button"
          class="tw-btn-outline"
          @click="dialog = true"
        >
          ສ້າງຂະແໜງ
        </button>
      </div>
    </div>

    <UiDataTable
      :headers="headers"
      :items="sectorData"
      :search="search"
      :loading="loading"
    >
      <template #no-data>
        <span class="text-base font-medium text-red-600">ຍັງບໍ່ມີຂໍ້ມູນ</span>
      </template>

      <template #item.idx="{ index }">
        <div>{{ index + 1 }}</div>
      </template>

      <template #item.actions="{ item }">
        <div v-if="role === 'rural_admin' || role === 'super_admin'" class="flex items-center gap-1">
          <UiTooltip text="ລືບ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-red-600 hover:bg-red-50"
              @click.stop="openDeleteSector(item.id)"
            >
              <UiIcon name="mdi-delete" size="18" />
            </button>
          </UiTooltip>
          <UiTooltip text="ແກ້ໄຂຂໍ້ມູນ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-primary hover:bg-primary/10"
              @click.stop="showUpdate(item)"
            >
              <UiIcon name="mdi-pencil" size="18" />
            </button>
          </UiTooltip>
        </div>
      </template>

      <template #item.employee="{ item }">
        <div class="flex items-center gap-1">
          <UiTooltip text="ເບີ່ງສະມາຊິກ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-emerald-600 hover:bg-emerald-50"
              @click.stop="openEmployee(item.id)"
            >
              <UiIcon name="mdi-account-group" size="18" />
            </button>
          </UiTooltip>
          <UiTooltip v-if="role === 'rural_admin' || role === 'super_admin'" text="ສ້າງສະມາຊິກ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-green-600 hover:bg-green-50"
              @click.stop="openCreateEmployee(item.id)"
            >
              <UiIcon name="mdi-account-multiple-plus" size="18" />
            </button>
          </UiTooltip>
        </div>
      </template>
    </UiDataTable>

    <!-- create sector -->
    <UiModal v-model="dialog" max-width="500px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ສ້າງຂະແໜງ
      </div>
      <div class="p-5">
        <label class="tw-label">ປ້ອນຊື່ຂະແໜງ</label>
        <input
          v-model="sector_title"
          type="text"
          class="tw-input"
          placeholder="ປ້ອນຊື່ຂະແໜງ"
        >
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="dialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="createSector">
          ບັນທຶກ
        </button>
      </div>
    </UiModal>

    <!-- update sector -->
    <UiModal v-model="dialogUpdate" max-width="500px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ອັບເດດຂະແໜງ
      </div>
      <div class="p-5">
        <label class="tw-label">ຊື່ຂະແໜງ</label>
        <input
          v-model="dataUpdate.sector_title"
          type="text"
          class="tw-input"
          placeholder="ຊື່ຂະແໜງ"
        >
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="dialogUpdate = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="updateSector">
          ບັນທຶກ
        </button>
      </div>
    </UiModal>

    <!-- show employee -->
    <UiModal v-model="dialogEmployee" max-width="1024px">
      <div class="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3.5">
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
            <UiIcon name="mdi-account" size="20" />
          </div>
          <h2 class="text-base font-semibold text-slate-800">ສະມາຊິກນອງກົມ</h2>
        </div>
        <button
          type="button"
          class="tw-btn-icon text-primary hover:bg-primary/10"
          @click="dialogEmployee = false"
        >
          <UiIcon name="mdi-power" size="20" />
        </button>
      </div>

      <div class="overflow-y-auto p-5">
        <div v-if="sectorEmployee?.length <= 0" class="py-12 text-center">
          <span class="text-lg font-medium text-red-600">ຍັງບໍ່ມີຂໍ້ມູນ</span>
        </div>

        <div v-else class="divide-y divide-slate-200">
          <div
            v-for="(item, index) in sectorEmployee"
            :key="index"
            class="flex flex-col gap-4 py-4 sm:flex-row"
          >
            <div class="shrink-0">
              <img
                :src="item.profile || '/logo.png'"
                alt="profile"
                class="h-44 w-36 rounded-lg border border-slate-200 object-cover"
              >
            </div>
            <div class="flex-1 space-y-2">
              <div class="flex items-start justify-between gap-2">
                <h3 class="text-lg font-bold text-slate-800">
                  ທ່ານ {{ item.name }} {{ item.last_name }} ( {{ item.position }} )
                </h3>
                <div class="flex items-center gap-1">
                  <UiTooltip text="ແກ້ໄຂ" position="top">
                    <button
                      type="button"
                      class="tw-btn-icon text-primary hover:bg-primary/10"
                      @click.stop="updateEm(item.id)"
                    >
                      <UiIcon name="mdi-account-edit" size="18" />
                    </button>
                  </UiTooltip>
                  <UiTooltip text="ລຶບ" position="top">
                    <button
                      type="button"
                      class="tw-btn-icon text-red-600 hover:bg-red-50"
                      @click.stop="openDeleteEm(item.id)"
                    >
                      <UiIcon name="mdi-delete" size="18" />
                    </button>
                  </UiTooltip>
                </div>
              </div>
              <p class="text-sm text-slate-700">ເບີໂທ: {{ item.phone }}</p>
              <p class="text-sm text-slate-700">ທີ່ຢູ່: {{ item.address }}</p>
              <p class="text-sm text-slate-700">ປະຫັວດ: {{ item.details }}</p>
            </div>
          </div>
        </div>
      </div>
    </UiModal>

    <!-- delete data sector -->
    <UiModal v-model="deleteDialog" max-width="500px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ລຶບຂະແໜງ
      </div>
      <div class="px-5 py-6 text-center text-slate-800">
        ທ່ານຕ້ອງການລືບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="deleteDialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteData">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>

    <!-- delete data sector Employee -->
    <UiModal v-model="deleteEmDialog" max-width="500px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ລຶບສະມາຊິກຂອງຂະແໜງ
      </div>
      <div class="px-5 py-6 text-center text-slate-800">
        ທ່ານຕ້ອງການລືບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="deleteEmDialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteEm">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>
  </div>
</template>
