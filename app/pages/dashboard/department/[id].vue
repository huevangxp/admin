<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const route = useRoute()
const router = useRouter()
const api = useApi()
const toast = useToast()

const deleteDialog = ref(false)
const expanded = ref<any[]>([])
const dialog = ref(false)
const dialogUpdateDO = ref(false)

const mData = ref<Record<string, any>>({})
const role = useCookie<string | null>('role')
const title = useCookie<string | null>('title')
const doId = ref<string | number>('')
const search = ref('')
const departmentDO = ref<any[]>([])
const department_organization_title = ref('')
const empModal = ref(false)
const empEntityId = ref<string | number>('')
const empEntityTitle = ref('')

const dessertHeaders: DataTableHeader[] = [
  {
    title: 'ລ/ດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຊື່ພະແນກ', key: 'title' },
  { title: 'ຈັດການສະມາຊິກ', key: 'employee', align: 'center', sortable: false },
  { title: 'ຈັດການ', key: 'actions', align: 'center', sortable: false },
]

function openEmployees(item: Record<string, any>, mode: 'list' | 'create' = 'list') {
  if (mode === 'create') {
    router.push({
      path: '/employee/create',
      query: { entityId: String(item.id), level: '6', tableName: 'ພະແນກແຂວງ', title: item.title || '' },
    })
    return
  }
  empEntityId.value = item.id
  empEntityTitle.value = item.title || ''
  empModal.value = true
}

const id = computed(() => route.params.id)

async function getDepartmentDO() {
  try {
    const res = await api.get<any[]>(`/select-prepare-department/${id.value}`)
    departmentDO.value = res || []
  }
  catch (err) {
    console.error(err)
  }
}

onMounted(() => {
  getDepartmentDO()
})

async function deleteDO() {
  try {
    await api.delete(`/delete-prepare-department/${doId.value}`)
    deleteDialog.value = false
    toast.success('ລືບຂໍ້ມູນສຳເລັດ')
    await getDepartmentDO()
  }
  catch {
    toast.error('ບໍ່ສຳມາດລຶບໄດ້')
  }
}

function updateDO(item: Record<string, any>) {
  mData.value = { ...item }
  dialogUpdateDO.value = true
}

async function updated() {
  try {
    const payload = {
      title: mData.value.title,
    }
    await api.put(`/update-prepare-department/${mData.value.id}`, payload)
    dialogUpdateDO.value = false
    toast.success('ສຳເລັດ')
    await getDepartmentDO()
  }
  catch {
    toast.error('ອັບເດັບບໍສຳເລັດ')
  }
}

function deleteData(targetId: string | number) {
  doId.value = targetId
  deleteDialog.value = true
}

async function createDO() {
  try {
    if (department_organization_title.value === '') {
      return toast.error('ກະລຸນາປ້ອນຂໍ້ມູນ')
    }
    const payload = {
      title: department_organization_title.value,
      province_id: id.value,
    }
    await api.post('/prepare-department', payload)
    await getDepartmentDO()
    toast.success('ສຳເລັດ')
    department_organization_title.value = ''
    dialog.value = false
  }
  catch (error) {
    console.error(error)
  }
}
</script>

<template>
  <div class="space-y-6">
    <h1 class="mt-4 text-2xl font-bold text-slate-800">
      ຈັດການຂໍ້ມູນພະແນກ
      <span class="border-b border-slate-900 pb-0.5 text-primary">{{ title }}</span>
    </h1>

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
      <div class="flex justify-end">
        <button type="button" class="tw-btn-outline" @click="dialog = true">
          ສ້າງພະແນກ
        </button>
      </div>
    </div>

    <UiDataTable
      v-model:expanded="expanded"
      :headers="dessertHeaders"
      :items="departmentDO"
      :search="search"
    >
      <template #no-data>
        <div class="py-4 text-base font-medium text-red-600">
          ຍັງບໍ່ມີຂໍ້ມູນ
        </div>
      </template>
      <template #item.idx="{ index }">
        <span>{{ index + 1 }}</span>
      </template>
      <template #item.employee="{ item }">
        <div class="flex items-center justify-center gap-1" @click.stop>
          <UiTooltip text="ເບິ່ງສະມາຊິກ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-teal-600 hover:bg-teal-50"
              @click="openEmployees(item, 'list')"
            >
              <UiIcon name="mdi-account-group" size="20" />
            </button>
          </UiTooltip>
          <UiTooltip text="ເພີ່ມສະມາຊິກ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-primary hover:bg-primary/10"
              @click="openEmployees(item, 'create')"
            >
              <UiIcon name="mdi-account-multiple-plus" size="20" />
            </button>
          </UiTooltip>
        </div>
      </template>
      <template #item.actions="{ item }">
        <div class="flex items-center justify-center gap-1">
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
              @click.stop="updateDO(item)"
            >
              <UiIcon name="mdi-pencil" size="18" />
            </button>
          </UiTooltip>
        </div>
      </template>
    </UiDataTable>

    <UiModal v-model="dialog" max-width="500px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ສ້າງພະແນກ
      </div>
      <div class="p-6">
        <label class="tw-label">ຊື່ພະແນກ</label>
        <input
          v-model="department_organization_title"
          type="text"
          placeholder="ຊື່ພະແນກ"
          class="tw-input"
        >
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="dialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="createDO()">
          ບັນທືກ
        </button>
      </div>
    </UiModal>

    <UiModal v-model="dialogUpdateDO" max-width="500px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ອັບເດບພະແນກ
      </div>
      <div class="p-6">
        <label class="tw-label">ຊື່ກົມ</label>
        <input
          v-model="mData.title"
          type="text"
          placeholder="ຊື່ກົມ"
          class="tw-input"
        >
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="dialogUpdateDO = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="updated()">
          ບັນທືກ
        </button>
      </div>
    </UiModal>

    <!-- delete department do -->
    <UiModal v-model="deleteDialog" max-width="500px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ລຶບຂໍ້ມູນ
      </div>
      <div class="px-6 py-6 text-center text-slate-800">
        ທ່ານຕ້ອງການລຶບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="deleteDialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteDO">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>

    <UiEmployeeManagerModal
      v-model="empModal"
      :entity-id="empEntityId"
      :entity-title="empEntityTitle"
      level="6"
      table-name="ພະແນກແຂວງ"
      :can-manage="true"
    />
  </div>
</template>
