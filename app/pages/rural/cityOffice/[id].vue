<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const api = useApi()
const route = useRoute()
const router = useRouter()
const toast = useToast()

const item = ref<Record<string, any> | null>(null)
const expanded = ref<any[]>([])
const openDeleteData = ref(false)
const openDeleteEmData = ref(false)
const title = ref('')
const office_title = ref('')
const dialogUdate = ref(false)
const dialogEmployee = ref(false)
const officeData = ref<Record<string, any>>({})
const officeGetData = ref<any[]>([])
const dialog = ref(false)
const ofId = ref<string | number>('')
const city = ref<any[]>([])
const office = ref<any[]>([])
const search = ref('')
const role = useCookie<string | null>('role')
const userId = useCookie<string | null>('userId')

const dessertHeaders: DataTableHeader[] = [
  {
    title: 'ລະຫັດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຊື່ຫ້ອງການ', key: 'title' },
  { title: 'ເມືອງ', key: 'office_title' },
  { title: 'ຈັດການ', key: 'actions' },
  { title: 'ຈັດການສະມາຊິກ', key: 'employee' },
]

const id = computed(() => route.query.id)
const pid = computed(() => route.query.pid)

async function seleteData() {
  try {
    const res = await api.get<any[]>(`/office/${id.value}`)
    office.value = Array.isArray(res) ? res : []
  }
  catch (error) {
    console.error(error)
  }
}

async function getCity() {
  try {
    const res = await api.get<any[]>(`/get-pid-city/${pid.value}`)
    city.value = Array.isArray(res) ? res : []
  }
  catch (error) {
    console.error(error)
  }
}

const { selectedDepartment, selectOffice } = useRuralNav()

watch(
  [id, pid],
  async () => {
    if (id.value) await seleteData()
    if (pid.value) await getCity()
  },
  { immediate: true },
)

function updateEm(emId: string | number) {
  router.push(`/rural/cityOffice/update/${emId}`)
}

async function openEmployee(row: Record<string, any>) {
  officeData.value = row
  dialogEmployee.value = true
  try {
    const res = await api.get<any[]>(`/employee?id=${row.id}&level=4&table_name=ເມືອງ`)
    officeGetData.value = Array.isArray(res) ? res : []
  }
  catch (error) {
    console.error(error)
  }
}

function deleteEm(emId: string | number) {
  ofId.value = emId
  openDeleteEmData.value = true
}

async function deleteEmData() {
  try {
    await api.delete(`/delete-employee/${ofId.value}`)
    toast.success('ສຳເລັດ')
    openDeleteEmData.value = false
    const res = await api.get<any[]>(`/employee?id=${officeData.value.id}&level=4&table_name=ເມືອງ`)
    officeGetData.value = Array.isArray(res) ? res : []
  }
  catch (error) {
    console.error(error)
  }
}

function openUpdate(row: Record<string, any>) {
  officeData.value = { ...row }
  dialogUdate.value = true
}

function openDelete(row: Record<string, any>) {
  officeData.value = row
  openDeleteData.value = true
}

async function updateOffice() {
  const payload = {
    title: officeData.value.title,
    office_title: officeData.value.office_title,
  }
  try {
    await api.put(`/office/${officeData.value.id}`, payload)
    toast.success('ສຳເລັດ')
    dialogUdate.value = false
    await seleteData()
  }
  catch (error) {
    console.error(error)
  }
}

function openCreateEmployee(officeId: string | number) {
  router.push(`/rural/cityOffice/member/${officeId}`)
}

async function deleteData() {
  try {
    await api.delete(`/office/${officeData.value.id}`)
    toast.success('ລຶບຂໍ້ມູນສຳເລັດ')
    openDeleteData.value = false
    await seleteData()
  }
  catch (error) {
    console.error(error)
  }
}

async function createOffice() {
  if (!title.value || !item.value) {
    toast.error('ປ້ອນຂໍ້ມູນໃຫ້ຄົບ')
    return
  }
  const payload = {
    province_department_id: id.value,
    title: title.value,
    office_title: item.value.title,
    city_id: item.value.id,
  }
  try {
    await api.post('/office', payload)
    toast.success('ສ້າງສຳເລັດ')
    dialog.value = false
    title.value = ''
    item.value = null
    await seleteData()
  }
  catch (error) {
    console.error(error)
  }
}

function moveToCityOffice(_event: Event, { item: row }: { item: any }) {
  selectOffice({ id: row.id, title: row.title, office_title: row.office_title })
  router.push(`/rural/cityUnit/${row.id}`)
}
</script>

<template>
  <div class="space-y-5">
    <UiRuralFlowBar active="cityOffice" />
    <UiPageHeader
      :title="selectedDepartment?.title ? `ຫ້ອງການເມືອງ — ${selectedDepartment.title}` : 'ຈັດການຂໍ້ມູນຂອງຫ້ອງການ'"
      subtitle="District / City Offices — ຈັດການຫ້ອງການເມືອງ ແລະ ສະມາຊິກ"
      icon="mdi-office-building-marker-outline"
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
          ສ້າງຫ້ອງເມືອງ
        </button>
      </div>
    </div>

    <UiDataTable
      v-model:expanded="expanded"
      :headers="dessertHeaders"
      :items="office"
      :search="search"
      item-key="id"
      @click:row="moveToCityOffice"
    >
      <template #no-data>
        <span class="text-base font-medium text-red-600">ຍັງບໍ່ມີຂໍ້ມູນ</span>
      </template>

      <template #item.idx="{ index }">
        <div>{{ index + 1 }}</div>
      </template>

      <template #item.actions="{ item: row }">
        <div v-if="role === 'rural_admin' || role === 'super_admin'" class="flex items-center gap-1">
          <UiTooltip text="ລຶບ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-red-600 hover:bg-red-50"
              @click.stop="openDelete(row)"
            >
              <UiIcon name="mdi-delete" size="18" />
            </button>
          </UiTooltip>
          <UiTooltip text="ແກ້ໄຂຂໍ້ມູນ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-primary hover:bg-primary/10"
              @click.stop="openUpdate(row)"
            >
              <UiIcon name="mdi-pencil" size="18" />
            </button>
          </UiTooltip>
        </div>
      </template>

      <template #item.employee="{ item: row }">
        <div class="flex items-center gap-1">
          <UiTooltip text="ເບີ່ງສະມາຊິກ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-emerald-600 hover:bg-emerald-50"
              @click.stop="openEmployee(row)"
            >
              <UiIcon name="mdi-account-group" size="18" />
            </button>
          </UiTooltip>
          <UiTooltip v-if="role === 'rural_admin' || role === 'super_admin'" text="ສ້າງສະມາຊິກ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-green-600 hover:bg-green-50"
              @click.stop="openCreateEmployee(row.id)"
            >
              <UiIcon name="mdi-account-multiple-plus" size="18" />
            </button>
          </UiTooltip>
        </div>
      </template>
    </UiDataTable>

    <UiModal v-model="dialog" max-width="500px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ສ້າງຫ້ອງເມືອງ
      </div>
      <div class="space-y-4 p-5">
        <div>
          <label class="tw-label">ປ້ອນຊື່ຫ້ອງການ</label>
          <input
            v-model="title"
            type="text"
            class="tw-input"
            placeholder="ປ້ອນຊື່ຫ້ອງການ"
          >
        </div>
        <div>
          <label class="tw-label">ເລືອກຊື່ເມືອງ</label>
          <select v-model="item" class="tw-input">
            <option :value="null" disabled>-- ເລືອກຊື່ເມືອງ --</option>
            <option v-for="c in city" :key="c.id" :value="c">
              {{ c.title }}
            </option>
          </select>
        </div>
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="dialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="createOffice">
          ສ້າງຫ້ອງການ
        </button>
      </div>
    </UiModal>

    <UiModal v-model="dialogUdate" max-width="500px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ຫ້ອງການ
      </div>
      <div class="space-y-4 p-5">
        <div>
          <label class="tw-label">ຊື່ຫ້ອງການ</label>
          <input
            v-model="officeData.title"
            type="text"
            class="tw-input"
            placeholder="ຊື່ຫ້ອງການ"
          >
        </div>
        <div>
          <label class="tw-label">ເມືອງ</label>
          <input
            v-model="officeData.office_title"
            type="text"
            class="tw-input"
            placeholder="ເມືອງ"
          >
        </div>
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="dialogUdate = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="updateOffice">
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
            ສະມາຊິກຂອງ{{ officeData.office_title }}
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
        <div v-if="officeGetData?.length <= 0" class="py-12 text-center">
          <span class="text-lg font-medium text-red-600">ຍັງບໍ່ມີຂໍ້ມູນ</span>
        </div>

        <div v-else class="divide-y divide-slate-200">
          <div
            v-for="(emp, index) in officeGetData"
            :key="index"
            class="flex flex-col gap-4 py-4 sm:flex-row"
          >
            <div class="shrink-0">
              <img
                :src="emp.profile || '/logo.png'"
                alt="profile"
                class="h-44 w-36 rounded-lg border border-slate-200 object-cover"
              >
            </div>
            <div class="flex-1 space-y-2">
              <div class="flex items-start justify-between gap-2">
                <h3 class="text-lg font-bold text-slate-800">
                  ທ່ານ {{ emp.name }} {{ emp.last_name }} ( {{ emp.position }} )
                </h3>
                <div v-if="role === 'rural_admin' || role === 'super_admin'" class="flex items-center gap-1">
                  <UiTooltip text="ແກ້ໄຂ" position="top">
                    <button
                      type="button"
                      class="tw-btn-icon text-primary hover:bg-primary/10"
                      @click.stop="updateEm(emp.id)"
                    >
                      <UiIcon name="mdi-account-edit" size="18" />
                    </button>
                  </UiTooltip>
                  <UiTooltip text="ລຶບ" position="top">
                    <button
                      type="button"
                      class="tw-btn-icon text-red-600 hover:bg-red-50"
                      @click.stop="deleteEm(emp.id)"
                    >
                      <UiIcon name="mdi-delete" size="18" />
                    </button>
                  </UiTooltip>
                </div>
              </div>
              <p class="text-sm text-slate-700">ເບີໂທ: {{ emp.phone }}</p>
              <p class="text-sm text-slate-700">ທີ່ຢູ່: {{ emp.address }}</p>
              <p class="text-sm text-slate-700">ປະຫັວດ: {{ emp.details }}</p>
            </div>
          </div>
        </div>
      </div>
    </UiModal>

    <!-- delete office -->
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
        <button type="button" class="tw-btn-primary" @click="deleteData">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>

    <!-- delete office employee -->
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
        <button type="button" class="tw-btn-primary" @click="deleteEmData">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>
  </div>
</template>
