<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const api = useApi()
const route = useRoute()
const router = useRouter()
const toast = useToast()

const expanded = ref<any[]>([])
const openDeleteData = ref(false)
const openDeleteEmData = ref(false)
const deleteDialog = ref(false)
const dialogEmployee = ref(false)
const dialog = ref(false)
const dialogUpdate = ref(false)
const dataPrepare = ref<any[]>([])
const title = ref('')
const search = ref('')
const uid = ref<string | number>('')
const unitData = ref<Record<string, any>>({})
const unitGetData = ref<any[]>([])
const unit = ref<any[]>([])
const role = useCookie<string | null>('role')

const dessertHeaders: DataTableHeader[] = [
  {
    title: 'ລະຫັດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຊື່ໜ່ວຍງານ', key: 'unit_title' },
  { title: 'ຈັດການ', key: 'actions' },
  { title: 'ຈັດການສະມາຊິກ', key: 'employee' },
]

const id = computed(() => route.params.id)

async function getUnit() {
  try {
    const res = await api.get<any[]>(`/office-unit/${id.value}`)
    unit.value = Array.isArray(res) ? res : []
  }
  catch (error) {
    console.error(error)
  }
}

async function getDataAll() {
  try {
    const res = await api.get<any[]>('/get-all-department-prepare?status=unit')
    dataPrepare.value = Array.isArray(res) ? res : []
  }
  catch (error) {
    console.error(error)
  }
}

const { selectedOffice } = useRuralNav()

onMounted(() => {
  getDataAll()
})

watch(
  id,
  (newId) => {
    if (newId) getUnit()
  },
  { immediate: true },
)

function openDeleteEm(emId: string | number) {
  uid.value = emId
  openDeleteEmData.value = true
}

async function deleteUnitEm() {
  try {
    await api.delete(`/delete-employee/${uid.value}`)
    openDeleteEmData.value = false
    toast.success('ສຳເລັດ')
    const res = await api.get<any[]>(`/employee?id=${unitData.value.id}&level=5&table_name=ໜ່ວຍງານ`)
    unitGetData.value = Array.isArray(res) ? res : []
  }
  catch (error) {
    console.error(error)
  }
}

function openDelete(item: Record<string, any>) {
  unitData.value = item
  openDeleteData.value = true
}

async function openEmployee(item: Record<string, any>) {
  unitData.value = item
  dialogEmployee.value = true
  try {
    const res = await api.get<any[]>(`/employee?id=${item.id}&level=5&table_name=ໜ່ວຍງານ`)
    unitGetData.value = Array.isArray(res) ? res : []
  }
  catch (error) {
    console.error(error)
  }
}

function updateEm(emId: string | number) {
  router.push(`/rural/cityUnit/update/${emId}`)
}

function openUpdate(item: Record<string, any>) {
  unitData.value = { ...item }
  dialogUpdate.value = true
}

async function updateUnit() {
  const payload = {
    title: unitData.value.unit_title,
  }
  try {
    await api.put(`/office-unit/${unitData.value.id}`, payload)
    toast.success('ສຳເລັດ')
    dialogUpdate.value = false
    await getUnit()
  }
  catch (error) {
    console.error(error)
  }
}

function openCreateEmployee(unitId: string | number) {
  router.push(`/rural/cityUnit/member/${unitId}`)
}

async function createOfficeUnit() {
  if (!title.value) {
    toast.error('ປ້ອນຊື່ຂະແໜງ')
    return
  }
  const payload = {
    office_id: id.value,
    title: title.value,
  }
  try {
    await api.post('/unit', payload)
    dialog.value = false
    toast.success('ສຳເລັດ')
    title.value = ''
    await getUnit()
  }
  catch (error) {
    console.error(error)
  }
}

async function deleteUnit() {
  try {
    await api.delete(`/office-unit/${unitData.value.id}`)
    toast.success('ສຳເລັດ')
    openDeleteData.value = false
    await getUnit()
  }
  catch (error) {
    console.error(error)
  }
}
</script>

<template>
  <div class="space-y-5">
    <UiRuralFlowBar active="cityUnit" />
    <UiPageHeader
      :title="selectedOffice?.title ? `ຈັດການໜ່ວຍງານ — ${selectedOffice.title}` : 'ຈັດການຂໍ້ມູນຂອງໜ່ວຍງານ'"
      subtitle="District Office Units — ຈັດການໜ່ວຍງານຂັ້ນເມືອງ"
      icon="mdi-lan"
    />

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
          ສ້າງໜ່ວຍງານ
        </button>
      </div>
    </div>

    <UiDataTable
      v-model:expanded="expanded"
      :headers="dessertHeaders"
      :items="unit"
      :search="search"
      item-key="id"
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
              @click.stop="openDelete(item)"
            >
              <UiIcon name="mdi-delete" size="18" />
            </button>
          </UiTooltip>
          <UiTooltip text="ແກ້ໄຂຂໍ້ມູນ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-primary hover:bg-primary/10"
              @click.stop="openUpdate(item)"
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
              @click.stop="openEmployee(item)"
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

    <UiModal v-model="dialog" max-width="500px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ສ້າງຊື່ໜ່ວຍງານ
      </div>
      <div class="p-5">
        <label class="tw-label">ເລືອກໜ່ວຍງານ</label>
        <input
          v-model="title"
          type="text"
          class="tw-input"
          placeholder="ເລືອກໜ່ວຍງານ"
        >
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="dialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="createOfficeUnit">
          ສ້າງໜ່ວຍງານ
        </button>
      </div>
    </UiModal>

    <UiModal v-model="dialogUpdate" max-width="500px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ໜ່ວຍງານ
      </div>
      <div class="p-5">
        <label class="tw-label">ຊື່ໜ່ວຍງານ</label>
        <input
          v-model="unitData.unit_title"
          type="text"
          class="tw-input"
        >
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="dialogUpdate = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="updateUnit">
          ບັນທືກ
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
          <h2 class="text-base font-semibold text-slate-800">
            ສະມາຊິກຂອງ{{ unitData?.unit_title }}
          </h2>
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
        <div v-if="unitGetData?.length <= 0" class="py-12 text-center">
          <span class="text-lg font-medium text-red-600">ຍັງບໍ່ມີຂໍ້ມູນ</span>
        </div>

        <div v-else class="divide-y divide-slate-200">
          <div
            v-for="(item, index) in unitGetData"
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

    <!-- delete unit data -->
    <UiModal v-model="openDeleteData" max-width="500px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ລຶບຂໍ້ມູນ
      </div>
      <div class="px-5 py-6 text-center text-slate-800">
        ທ່ານຕ້ອງການລຶບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="openDeleteData = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteUnit">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>

    <!-- delete unit employee data -->
    <UiModal v-model="openDeleteEmData" max-width="500px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ລຶບຂໍ້ມູນ
      </div>
      <div class="px-5 py-6 text-center text-slate-800">
        ທ່ານຕ້ອງການລຶບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="openDeleteEmData = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteUnitEm">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>
  </div>
</template>
