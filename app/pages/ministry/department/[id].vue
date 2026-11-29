<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const api = useApi()
const toast = useToast()
const route = useRoute()
const router = useRouter()
const departmentStore = useDepartmentStore()

const role = useCookie<string | null>('role')
const title = useCookie<string | null>('title')

const deleteDialog = ref(false)
const deleteEmDialog = ref(false)
const expanded = ref<any[]>([])
const dataPrepare = ref<Record<string, any>[]>([])
const dialog = ref(false)
const dialogUpdateDO = ref(false)
const dialogEmployee = ref(false)
const departmentDOData = ref<Record<string, any>>({})
const mData = ref<Record<string, any>>({})
const doId = ref<string | number>('')
const search = ref('')
const employeeDepartmentDO = ref<any>([])
const departmentDO = ref<{ rows?: Record<string, any>[] }>({ rows: [] })
const department_organization_title = ref('')
const loading = ref(false)

const dessertHeaders: DataTableHeader[] = [
  {
    title: 'ລ/ດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຊື່ກົມ', key: 'department_organization_title' },
  { title: 'ຈັດການ', key: 'actions' },
  { title: 'ຈັດການສະມາຊິກ', key: 'employee' },
]

const id = computed(() => route.params.id as string)

const employeeList = computed<Record<string, any>[]>(() => {
  if (Array.isArray(employeeDepartmentDO.value)) {
    return employeeDepartmentDO.value
  }
  return employeeDepartmentDO.value?.rows ?? []
})

async function getData() {
  try {
    const res = await api.get<Record<string, any>[]>(
      '/get-all-department-prepare?status=department_oganization',
    )
    dataPrepare.value = res ?? []
  }
  catch (error) {
    console.error(error)
  }
}

function deleteEm(itemId: string | number) {
  doId.value = itemId
  deleteEmDialog.value = true
}

async function deleteDOEm() {
  try {
    await api.delete(`/delete-employee/${doId.value}`)
    deleteEmDialog.value = false
    toast.success('ສຳເລັດ')

    const res = await api.get<any>(
      `/employee?id=${departmentDOData.value.id}&level=1&table_name=ກົມ`,
    )
    employeeDepartmentDO.value = res ?? []
  }
  catch (error) {
    console.error(error)
  }
}

async function deleteDO() {
  try {
    await api.delete(`/department-organization/${doId.value}`)
    deleteDialog.value = false
    toast.success('ລືບຂໍ້ມູນສຳເລັດ')
    await getDepartmentDO()
  }
  catch {
    toast.error('ບໍ່ສຳມາດລຶບໄດ້')
  }
}

function updateEm(itemId: string | number) {
  router.push(`/ministry/department/update/${itemId}`)
}

async function getDepartmentDO() {
  loading.value = true
  try {
    const res = await api.get<{ rows?: Record<string, any>[] }>(
      `/department-organizations/${id.value}`,
    )
    departmentDO.value = res ?? { rows: [] }
  }
  catch (error) {
    console.error(error)
  }
  finally {
    loading.value = false
  }
}

function openCreateEmployee(itemId: string | number) {
  router.push(`/ministry/department/member/${itemId}`)
}

function updateDO(item: Record<string, any>) {
  mData.value = { ...item }
  dialogUpdateDO.value = true
}

async function updated() {
  if (!mData.value.department_organization_title) {
    toast.error('ຈຳເປັນ')
    return
  }
  const payload = {
    department_organization_title: mData.value.department_organization_title,
  }
  try {
    await api.put(`/department-organization/${mData.value.id}`, payload)
    dialogUpdateDO.value = false
    toast.success('ສຳເລັດ')
    await getDepartmentDO()
  }
  catch {
    toast.error('ອັບເດັບບໍສຳເລັດ')
  }
}

async function openEmployee(item: Record<string, any>) {
  try {
    departmentDOData.value = item
    const res = await api.get<any>(
      `/employee?id=${item.id}&level=1&table_name=ກົມ`,
    )
    employeeDepartmentDO.value = res ?? []
    dialogEmployee.value = true
  }
  catch (error) {
    console.error(error)
  }
}

function moveTocreate(_event: Event, { item }: { item: Record<string, any> }) {
  router.push(`/ministry/departData/${item.id}`)
}

function deleteData(itemId: string | number) {
  doId.value = itemId
  deleteDialog.value = true
}

async function createDO() {
  try {
    if (department_organization_title.value === '') {
      toast.error('ກະລຸນາປ້ອນຂໍ້ມູນ')
      return
    }
    const payload = {
      department_organization_title: department_organization_title.value,
      ministry_id: id.value,
    }
    await departmentStore.createDepartmentDO({ ...payload })
    department_organization_title.value = ''
    await getDepartmentDO()
    dialog.value = false
  }
  catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  getDepartmentDO()
  getData()
})
</script>

<template>
  <div class="w-full space-y-6 p-4 md:p-6">
    <h1 class="text-2xl font-bold text-slate-800">
      ຈັດການຂໍ້ມູນກົມຂອງ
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
        <button
          v-if="role === 'super_admin'"
          type="button"
          class="tw-btn-danger"
          @click="router.back()"
        >
          ຍົກເລິກ
        </button>

        <button
          v-if="role === 'ministry_admin' || role === 'super_admin'"
          type="button"
          class="tw-btn-outline"
          @click="dialog = true"
        >
          ສ້າງກົມຈັດຕັ້ງ
        </button>
      </div>
    </div>

    <UiDataTable
      v-model:expanded="expanded"
      :headers="dessertHeaders"
      :items="departmentDO.rows ?? []"
      :loading="loading"
      item-key="id"
      :search="search"
      no-data-text="ຍັງບໍ່ມີຂໍ້ມູນ"
      @click:row="moveTocreate"
    >
      <template #no-data>
        <span class="text-base font-medium text-red-600">ຍັງບໍ່ມີຂໍ້ມູນ</span>
      </template>

      <template #item.idx="{ index }">
        <span>{{ index + 1 }}</span>
      </template>

      <template #item.actions="{ item }">
        <div v-if="role === 'ministry_admin' || role === 'super_admin'" class="flex items-center gap-1">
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
        <span v-else class="text-xs font-medium text-red-600">ບໍ່ສາມາດແກ້ໄຂໄດ້</span>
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

          <UiTooltip v-if="role === 'ministry_admin' || role === 'super_admin'" text="ສ້າງສະມາຊິກ" position="bottom">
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

    <!-- Open Employee Modal -->
    <UiModal v-model="dialogEmployee" max-width="95vw">
      <div class="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
            <UiIcon name="mdi-account" size="22" color="text-white" />
          </div>
          <h2 class="text-lg font-semibold text-slate-800">
            ສະມາຊິກຂອງ{{ departmentDOData?.department_organization_title }}
          </h2>
        </div>

        <button
          type="button"
          class="tw-btn-icon text-primary hover:bg-primary/10"
          @click="dialogEmployee = false"
        >
          <UiIcon name="mdi-power" size="22" />
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-6">
        <div v-if="employeeList.length <= 0" class="py-12 text-center">
          <p class="text-lg font-medium text-red-600">ຍັງບໍ່ມີຂໍ້ມູນ</p>
        </div>

        <div v-else class="divide-y divide-slate-200">
          <div
            v-for="(item, index) in employeeList"
            :key="index"
            class="flex flex-col gap-5 py-5 md:flex-row"
          >
            <div class="h-48 w-full shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 md:w-44">
              <img
                :src="item.profile || '/logo.png'"
                alt="profile"
                class="h-full w-full object-contain"
              >
            </div>

            <div class="flex-1 space-y-2">
              <div class="flex items-start justify-between gap-4">
                <h3 class="text-lg font-bold text-slate-800">
                  ທ່ານ {{ item.name }} {{ item.last_name }} ( {{ item.position }} )
                </h3>

                <div v-if="role === 'ministry_admin' || role === 'super_admin'" class="flex shrink-0 items-center gap-1">
                  <UiTooltip text="ລຶບ" position="top">
                    <button
                      type="button"
                      class="tw-btn-icon text-red-600 hover:bg-red-50"
                      @click.stop="deleteEm(item.id)"
                    >
                      <UiIcon name="mdi-delete" size="18" />
                    </button>
                  </UiTooltip>
                  <UiTooltip text="ແກ້ໄຂ" position="top">
                    <button
                      type="button"
                      class="tw-btn-icon text-primary hover:bg-primary/10"
                      @click.stop="updateEm(item.id)"
                    >
                      <UiIcon name="mdi-account-edit" size="18" />
                    </button>
                  </UiTooltip>
                </div>
              </div>

              <div class="space-y-1 text-sm text-slate-700">
                <p><span class="font-medium text-slate-900">ເບີໂທ:</span> {{ item.phone }}</p>
                <p><span class="font-medium text-slate-900">ທີ່ຢູ່:</span> {{ item.address }}</p>
                <p><span class="font-medium text-slate-900">ປະຫັວດ:</span> {{ item.details }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UiModal>

    <!-- Create DO Modal -->
    <UiModal v-model="dialog" max-width="500px">
      <form @submit.prevent="createDO">
        <div class="bg-primary px-6 py-4 text-lg font-semibold text-white">
          ສ້າງກົມ
        </div>
        <div class="p-6">
          <label class="tw-label">ສ້າງກົມ</label>
          <input
            v-model="department_organization_title"
            type="text"
            class="tw-input"
            placeholder="ສ້າງກົມ"
            required
          >
        </div>
        <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button type="button" class="tw-btn-danger-outline" @click="dialog = false">
            ຍົກເລິກ
          </button>
          <button type="submit" class="tw-btn-primary">
            ບັນທືກ
          </button>
        </div>
      </form>
    </UiModal>

    <!-- Update DO Modal -->
    <UiModal v-model="dialogUpdateDO" max-width="500px">
      <form @submit.prevent="updated">
        <div class="bg-primary px-6 py-4 text-lg font-semibold text-white">
          ອັບເດບກົມ
        </div>
        <div class="p-6">
          <label class="tw-label">ຊື່ກົມ</label>
          <input
            v-model="mData.department_organization_title"
            type="text"
            class="tw-input"
            placeholder="ຊື່ກົມ"
            required
          >
        </div>
        <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button type="button" class="tw-btn-danger-outline" @click="dialogUpdateDO = false">
            ຍົກເລິກ
          </button>
          <button type="submit" class="tw-btn-primary">
            ບັນທືກ
          </button>
        </div>
      </form>
    </UiModal>

    <!-- Delete Department DO Modal -->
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

    <!-- Delete Department DO Employee Modal -->
    <UiModal v-model="deleteEmDialog" max-width="500px" :persistent="true">
      <div class="bg-primary px-6 py-4 text-lg font-semibold text-white">
        ລຶບຂໍ້ມູນ
      </div>
      <div class="px-6 py-8 text-center text-slate-800">
        ທ່ານຕ້ອງການລຶບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="deleteEmDialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteDOEm">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>
  </div>
</template>
