<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const api = useApi()
const route = useRoute()
const router = useRouter()
const toast = useToast()
const { formatDate } = useDateFormat()

const expanded = ref<any[]>([])
const openDeleteData = ref(false)
const singleExpand = ref(false)
const dialogUdate = ref(false)
const dialog = ref(false)
const search = ref('')
const title = ref('')
const cityData = ref<Record<string, any>>({})
const role = useCookie<string | null>('role')
const city = ref<any[]>([])
const getCityData = ref<any[]>([])
const empModal = ref(false)
const empEntityId = ref<string | number>('')
const empEntityTitle = ref('')

const canManage = computed(() => role.value === 'super_admin' || role.value === 'rural_admin')

const headers: DataTableHeader[] = [
  {
    title: 'ລຳດັບ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ເມືອງ', key: 'title' },
  { title: 'ວັນທີ່ສ້າງ', key: 'created_at' },
  { title: 'ຈັດການສະມາຊິກ', key: 'employee', align: 'center', sortable: false },
  { title: 'ຈັດການ', key: 'actions', align: 'center', sortable: false },
]

function openEmployees(item: Record<string, any>, mode: 'list' | 'create' = 'list') {
  const name = item.title || item.district_title || ''
  if (mode === 'create') {
    router.push({
      path: '/employee/create',
      query: { entityId: String(item.id), level: '7', tableName: 'ຂັ້ນເມືອງ', title: name },
    })
    return
  }
  empEntityId.value = item.id
  empEntityTitle.value = name
  empModal.value = true
}

const id = computed(() => route.query.id)
const pid = computed(() => route.query.pid)

async function fetchDistricts() {
  try {
    const res = await api.get<any[]>(`/district/${id.value}`)
    getCityData.value = Array.isArray(res) ? res : []
  }
  catch (error) {
    console.error(error)
  }
}

const { selectedProvince, selectProvinceById } = useRuralNav()

watch(
  [id, pid],
  async ([newId]) => {
    if (newId) {
      await selectProvinceById(String(newId))
      await fetchDistricts()
    }
  },
  { immediate: true },
)

function openDelete(item: Record<string, any>) {
  cityData.value = item
  openDeleteData.value = true
}

function openUdate(item: Record<string, any>) {
  dialogUdate.value = true
  cityData.value = { ...item }
}

async function updateCity() {
  const payload = {
    title: cityData.value.title ?? cityData.value.district_title,
  }
  try {
    await api.put(`/district/${cityData.value.id}`, payload)
    toast.success('ສຳເລັດ')
    dialogUdate.value = false
    await fetchDistricts()
  }
  catch (error) {
    console.error(error)
  }
}

async function deleteCity() {
  try {
    await api.delete(`/district/${cityData.value.id}`)
    openDeleteData.value = false
    await fetchDistricts()
  }
  catch (error) {
    console.error(error)
  }
}

async function createCity() {
  try {
    const payload = {
      province_id: id.value,
      title: title.value,
      pid: pid.value,
    }
    await api.post('/district', payload)
    dialog.value = false
    title.value = ''
    await fetchDistricts()
  }
  catch (error) {
    console.error(error)
  }
}

async function getCity() {
  try {
    const res = await api.get<any[]>(`/address/city/${pid.value}`)
    city.value = Array.isArray(res) ? res : []
  }
  catch (error) {
    console.error(error)
  }
  dialog.value = true
}
</script>

<template>
  <div class="space-y-5">
    <UiRuralFlowBar active="city" />
    <UiPageHeader
      :title="selectedProvince?.province_title ? `ຈັດການຂໍ້ມູນເມືອງ — ${selectedProvince.province_title}` : 'ຈັດການຂໍ້ມູນຂອງເມືອງ'"
      subtitle="Cities &amp; Districts Management — ຈັດການເມືອງພາຍໃນແຂວງ"
      icon="mdi-city-variant-outline"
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
          v-if="role === 'super_admin' || role === 'rural_admin'"
          type="button"
          class="tw-btn-outline"
          @click="getCity"
        >
          ສ້າງເມືອງ
        </button>
      </div>
    </div>

    <UiDataTable
      v-model:expanded="expanded"
      :headers="headers"
      :items="getCityData"
      :search="search"
      item-key="id"
    >
      <template #no-data>
        <span class="text-base font-medium text-red-600">ຍັງບໍ່ມີຂໍ້ມູນ</span>
      </template>

      <template #item.idx="{ index }">
        <div>{{ index + 1 }}</div>
      </template>

      <template #item.created_at="{ item }">
        <div>{{ formatDate(item.created_at) }}</div>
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
          <UiTooltip v-if="canManage" text="ເພີ່ມສະມາຊິກ" position="bottom">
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
        <div v-if="canManage" class="flex items-center justify-center gap-1">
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
              @click.stop="openUdate(item)"
            >
              <UiIcon name="mdi-pencil" size="18" />
            </button>
          </UiTooltip>
        </div>
      </template>
    </UiDataTable>

    <UiModal v-model="dialog" max-width="500px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ສ້າງເມືອງ
      </div>
      <div class="p-5">
        <label class="tw-label">ເລືອກຊື່ເມືອງ</label>
        <input
          v-model="title"
          type="text"
          class="tw-input"
          placeholder="ເລືອກຊື່ເມືອງ"
        >
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="dialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="createCity">
          ສ້າງເມືອງ
        </button>
      </div>
    </UiModal>

    <UiModal v-model="dialogUdate" max-width="500px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ແກ້ໄຂເມືອງ
      </div>
      <div class="p-5">
        <label class="tw-label">ຊື່ເມືອງ</label>
        <input
          v-model="cityData.title"
          type="text"
          class="tw-input"
        >
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="dialogUdate = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="updateCity">
          ສ້າງເມືອງ
        </button>
      </div>
    </UiModal>

    <UiModal v-model="openDeleteData" max-width="500px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ລືມຂໍ້ມູນ
      </div>
      <div class="px-5 py-6 text-center text-slate-800">
        ທ່ານຕ້ອງການລືບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="openDeleteData = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteCity">
          ລືມຂໍ້ມູນ
        </button>
      </div>
    </UiModal>

    <UiEmployeeManagerModal
      v-model="empModal"
      :entity-id="empEntityId"
      :entity-title="empEntityTitle"
      level="7"
      table-name="ຂັ້ນເມືອງ"
      :can-manage="canManage"
    />
  </div>
</template>
