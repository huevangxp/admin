<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const api = useApi()
const route = useRoute()
const router = useRouter()
const toast = useToast()
const { selectedProvince, selectProvinceById, selectDepartment } = useRuralNav()

const title = useCookie<string | null>('title')
const role = useCookie<string | null>('role')
const expanded = ref<any[]>([])
const dialog = ref(false)
const deleteDialog = ref(false)
const deleteId = ref<string | number>('')
const titleName = ref('')
const search = ref('')
const loading = ref(false)
const provinceDepartment = ref<{ rows?: any[] }>({})
const empModal = ref(false)
const empEntityId = ref<string | number>('')
const empEntityTitle = ref('')

const dessertHeaders: DataTableHeader[] = [
  {
    title: 'ລຳດັບ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຊື່ພະແນກ', key: 'title' },
  { title: 'ຂໍ້ມູນຍ່ອຍ', key: 'subnav', align: 'center', sortable: false },
  { title: 'ຈັດການສະມາຊິກ', key: 'employee', align: 'center', sortable: false },
  { title: 'ຈັດການ', key: 'actions', align: 'center', sortable: false },
]

function openEmployees(item: any, mode: 'list' | 'create' = 'list') {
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

const id = computed(() => String(route.params.id || ''))
const activeProvincePid = computed(() => selectedProvince.value?.pid ?? selectedProvince.value?.id ?? id.value)
const activeProvinceName = computed(() => selectedProvince.value?.province_title || title.value || '')
const canManage = computed(() => role.value === 'super_admin' || role.value === 'rural_admin')

async function fetchDepartment() {
  if (!id.value) return
  loading.value = true
  try {
    const res = await api.get<{ rows?: any[] }>(`/rarul_department/${id.value}`)
    provinceDepartment.value = res ?? {}
  }
  catch (error) {
    console.error(error)
  }
  finally {
    loading.value = false
  }
}

watch(
  id,
  async (newId) => {
    if (!newId) return
    await selectProvinceById(newId)
    await fetchDepartment()
  },
  { immediate: true },
)

function moveToDepartmentType(_event: Event, { item }: { item: any }) {
  selectDepartment({ id: item.id, pid: item.pid ?? activeProvincePid.value, title: item.title })
  router.push(`/rural/department/departmentType/data?id=${item.id}&pid=${item.pid ?? activeProvincePid.value}`)
}

function goSector(item: any) {
  selectDepartment({ id: item.id, pid: item.pid ?? activeProvincePid.value, title: item.title })
  router.push(`/rural/sector/${item.id}`)
}

function goCityOffice(item: any) {
  selectDepartment({ id: item.id, pid: item.pid ?? activeProvincePid.value, title: item.title })
  router.push(`/rural/cityOffice/data?id=${item.id}&pid=${item.pid ?? activeProvincePid.value}`)
}

function openDelete(item: any) {
  deleteId.value = item.id
  deleteDialog.value = true
}

async function confirmDelete() {
  try {
    await api.delete(`/delete-rural/${deleteId.value}`)
    toast.success('ລຶບຂໍ້ມູນສຳເລັດ')
    deleteDialog.value = false
    await fetchDepartment()
  }
  catch (error) {
    console.error(error)
    toast.error('ບໍ່ສາມາດລຶບຂໍ້ມູນໄດ້')
  }
}

async function createRuralDepartment() {
  if (!titleName.value.trim()) {
    toast.error('ກະລຸນາປ້ອນຊື່ພະແນກ')
    return
  }
  const payload = {
    title: titleName.value.trim(),
    province_id: id.value,
  }
  try {
    await api.post('/rarul_department', payload)
    toast.success('ສ້າງພະແນກສຳເລັດ')
    titleName.value = ''
    dialog.value = false
    await fetchDepartment()
  }
  catch (error) {
    console.error(error)
  }
}
</script>

<template>
  <div class="space-y-5">
    <UiRuralFlowBar active="department" />

    <UiPageHeader
      :title="`ຈັດການຂໍ້ມູນພະແນກ ${activeProvinceName}`"
      subtitle="Provincial Departments — ພະແນກຂັ້ນແຂວງ"
      icon="mdi-domain"
    >
      <template #actions>
        <NuxtLink
          :to="`/rural/city/data?id=${id}&pid=${activeProvincePid}`"
          class="tw-btn-outline"
        >
          <UiIcon name="mdi-city-variant-outline" size="18" />
          <span>ຈັດການເມືອງ</span>
        </NuxtLink>
        <button
          v-if="canManage"
          type="button"
          class="tw-btn-primary"
          @click="dialog = true"
        >
          <UiIcon name="mdi-plus" size="18" />
          <span>ສ້າງພະແນກ</span>
        </button>
      </template>
    </UiPageHeader>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-sm">
        <UiIcon name="mdi-magnify" size="18" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
        <input
          v-model="search"
          type="text"
          placeholder="ຄົ້ນຫາພະແນກ..."
          class="tw-input pl-9"
        >
      </div>
    </div>

    <UiDataTable
      v-model:expanded="expanded"
      :headers="dessertHeaders"
      :items="provinceDepartment?.rows ?? []"
      :loading="loading"
      item-key="id"
      :search="search"
      @click:row="moveToDepartmentType"
    >
      <template #item.idx="{ index }">
        <div>{{ index + 1 }}</div>
      </template>

      <template #item.subnav="{ item }">
        <div class="flex items-center justify-center gap-2" @click.stop>
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-600 hover:text-white cursor-pointer"
            @click="goSector(item)"
          >
            <UiIcon name="mdi-file-tree-outline" size="15" />
            <span>ຂະແໜງ</span>
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-600 hover:text-white cursor-pointer"
            @click="goCityOffice(item)"
          >
            <UiIcon name="mdi-office-building-marker-outline" size="15" />
            <span>ຫ້ອງການເມືອງ</span>
          </button>
        </div>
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
        <div v-if="canManage" class="flex items-center justify-center gap-1" @click.stop>
          <UiTooltip text="ແກ້ໄຂຂໍ້ມູນ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-primary hover:bg-primary/10"
              @click="router.push(`/dashboard/adminRarul/update/${item.id}`)"
            >
              <UiIcon name="mdi-pencil" size="18" />
            </button>
          </UiTooltip>
          <UiTooltip text="ລຶບຂໍ້ມູນ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-red-600 hover:bg-red-50"
              @click="openDelete(item)"
            >
              <UiIcon name="mdi-delete" size="18" />
            </button>
          </UiTooltip>
        </div>
      </template>
    </UiDataTable>

    <!-- Create Provincial Department Modal -->
    <UiModal v-model="dialog" max-width="480px">
      <div class="bg-gradient-to-r from-[#0F766E] to-[#0D9488] px-5 py-4 text-base font-semibold text-white">
        ສ້າງພະແນກແຂວງ
      </div>
      <form @submit.prevent="createRuralDepartment">
        <div class="p-5">
          <label class="tw-label">ຊື່ພະແນກ</label>
          <input
            v-model="titleName"
            type="text"
            class="tw-input"
            placeholder="ປ້ອນຊື່ພະແນກ"
            required
          >
        </div>
        <div class="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3.5">
          <button type="button" class="tw-btn-ghost border border-slate-200" @click="dialog = false">
            ຍົກເລີກ
          </button>
          <button type="submit" class="tw-btn-primary">
            ບັນທຶກ
          </button>
        </div>
      </form>
    </UiModal>

    <!-- Delete Confirmation Modal -->
    <UiModal v-model="deleteDialog" max-width="440px" :persistent="true">
      <div class="bg-red-600 px-5 py-4 text-base font-semibold text-white">
        ຢືນຢັນການລຶບຂໍ້ມູນ
      </div>
      <div class="px-6 py-7 text-center text-sm text-slate-700">
        ທ່ານຕ້ອງການລຶບພະແນກນີ້ບໍ່?
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3.5">
        <button type="button" class="tw-btn-ghost border border-slate-200" @click="deleteDialog = false">
          ຍົກເລີກ
        </button>
        <button type="button" class="tw-btn-danger" @click="confirmDelete">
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
      :can-manage="canManage"
    />
  </div>
</template>
