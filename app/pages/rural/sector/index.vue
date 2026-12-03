<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const api = useApi()
const toast = useToast()
const { formatDate } = useDateFormat()
const role = useCookie<string | null>('role')

const loading = ref(true)
const sectors = ref<any[]>([])
const provinces = ref<any[]>([])
const departments = ref<any[]>([])
const search = ref('')
const selectedProvinceId = ref('')

const canManage = computed(() => role.value === 'super_admin' || role.value === 'rural_admin')

// Create modal
const createModal = ref(false)
const createProvinceId = ref('')
const createDepartmentId = ref('')
const createTitle = ref('')
const creating = ref(false)

// Edit & Delete modals
const editModal = ref(false)
const editTarget = ref<any | null>(null)
const editTitle = ref('')
const saving = ref(false)

const deleteTarget = ref<any | null>(null)
const deleting = ref(false)

const headers = computed<DataTableHeader[]>(() => {
  const base: DataTableHeader[] = [
    { title: 'ລ/ດ', key: 'idx', sortable: false },
    { title: 'ຊື່ຂະແໜງ', key: 'sector_title' },
    { title: 'ພະແນກແຂວງ', key: 'department_title' },
    { title: 'ແຂວງ', key: 'province_title' },
    { title: 'ວັນທີສ້າງ', key: 'created_at' },
  ]
  if (canManage.value) {
    base.push({ title: 'ຈັດການ', key: 'actions', sortable: false })
  }
  return base
})

const filteredCreateDepartments = computed(() => {
  if (!createProvinceId.value) return departments.value
  return departments.value.filter(d => String(d.province_id || '') === createProvinceId.value)
})

function normalizeList(res: any): any[] {
  if (Array.isArray(res)) return res
  if (Array.isArray(res?.rows)) return res.rows
  return []
}

async function fetchData() {
  loading.value = true
  try {
    const [secRes, provRes, deptRes] = await Promise.all([
      api.get<any>('/sector-all'),
      api.get<any>('/province'),
      api.get<any>('/reports-provinces-department'),
    ])
    sectors.value = normalizeList(secRes)
    provinces.value = normalizeList(provRes)
    departments.value = normalizeList(deptRes)
  }
  catch (err) {
    console.error(err)
    toast.error('ໂຫຼດຂໍ້ມູນຂະແໜງບໍ່ສຳເລັດ')
  }
  finally {
    loading.value = false
  }
}

const filteredSectors = computed(() => {
  let list = sectors.value
  if (selectedProvinceId.value) {
    list = list.filter(s => String(s.province_id || '') === selectedProvinceId.value)
  }
  const q = search.value.trim().toLowerCase()
  if (q) {
    list = list.filter(s =>
      `${s.sector_title || ''} ${s.department_title || ''} ${s.province_title || ''}`
        .toLowerCase()
        .includes(q),
    )
  }
  return list
})

function openCreate() {
  createProvinceId.value = selectedProvinceId.value || ''
  createDepartmentId.value = ''
  createTitle.value = ''
  createModal.value = true
}

watch(createProvinceId, () => {
  createDepartmentId.value = ''
})

async function saveCreate() {
  if (!createDepartmentId.value || !createTitle.value.trim()) {
    toast.error('ກະລຸນາເລືອກພະແນກ ແລະ ປ້ອນຊື່ຂະແໜງ')
    return
  }
  creating.value = true
  try {
    await api.post('/sector', {
      rarul_department_id: createDepartmentId.value,
      sector_title: createTitle.value.trim(),
    })
    toast.success('ເພີ່ມຂໍ້ມູນຂະແໜງສຳເລັດ')
    createModal.value = false
    await fetchData()
  }
  catch (err) {
    console.error(err)
    toast.error('ເພີ່ມຂໍ້ມູນຂະແໜງບໍ່ສຳເລັດ')
  }
  finally {
    creating.value = false
  }
}

function openEdit(item: any) {
  editTarget.value = item
  editTitle.value = item.sector_title || ''
  editModal.value = true
}

async function saveEdit() {
  if (!editTarget.value?.id || !editTitle.value.trim()) return
  saving.value = true
  try {
    await api.put(`/sector/${editTarget.value.id}`, {
      sector_title: editTitle.value.trim(),
    })
    toast.success('ອັບເດດຂໍ້ມູນຂະແໜງສຳເລັດ')
    editModal.value = false
    await fetchData()
  }
  catch (err) {
    console.error(err)
    toast.error('ອັບເດດຂໍ້ມູນບໍ່ສຳເລັດ')
  }
  finally {
    saving.value = false
  }
}

async function confirmDelete() {
  if (!deleteTarget.value?.id) return
  deleting.value = true
  try {
    await api.delete(`/sector/${deleteTarget.value.id}`)
    toast.success('ລຶບຂໍ້ມູນຂະແໜງສຳເລັດ')
    deleteTarget.value = null
    await fetchData()
  }
  catch (err) {
    console.error(err)
    toast.error('ລຶບຂໍ້ມູນບໍ່ສຳເລັດ')
  }
  finally {
    deleting.value = false
  }
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="space-y-6">
    <UiPageHeader
      title="ຂໍ້ມູນຂະແໜງທັງໝົດ"
      subtitle="ລວມຂໍ້ມູນຂະແໜງທັງໝົດໃນຂັ້ນທ້ອງຖີ່ນ"
      icon="mdi-file-tree-outline"
      :breadcrumbs="[{ label: 'ຂໍ້ມູນຂະແໜງ' }]"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary-dark ring-1 ring-primary/20">
            ທັງໝົດ {{ filteredSectors.length }} ຂະແໜງ
          </span>
          <button
            v-if="canManage"
            type="button"
            class="tw-btn-primary inline-flex items-center gap-1.5 text-xs"
            @click="openCreate"
          >
            <UiIcon name="mdi-plus" size="16" />
            <span>ເພີ່ມຂະແໜງ</span>
          </button>
        </div>
      </template>
    </UiPageHeader>

    <div class="tw-card p-4">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="relative">
          <UiIcon name="mdi-magnify" size="18" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
          <input
            v-model="search"
            type="text"
            placeholder="ຄົ້ນຫາຊື່ຂະແໜງ, ພະແນກ, ແຂວງ..."
            class="tw-input pl-9"
          >
        </div>

        <select v-model="selectedProvinceId" class="tw-input">
          <option value="">-- ທຸກແຂວງ --</option>
          <option v-for="p in provinces" :key="p.id" :value="String(p.id)">
            {{ p.province_title }}
          </option>
        </select>
      </div>
    </div>

    <div class="tw-card overflow-hidden">
      <UiDataTable
        :headers="headers"
        :items="filteredSectors"
        :loading="loading"
        :items-per-page="15"
        no-data-text="ບໍ່ພົບຂໍ້ມູນຂະແໜງ"
      >
        <template #item.idx="{ index }">
          <span class="font-medium text-slate-500">{{ index + 1 }}</span>
        </template>

        <template #item.department_title="{ item }">
          <span class="font-medium text-slate-700">{{ item.department_title || '-' }}</span>
        </template>

        <template #item.province_title="{ item }">
          <span class="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary-dark">
            {{ item.province_title || '-' }}
          </span>
        </template>

        <template #item.created_at="{ item }">
          <span>{{ formatDate(item.created_at) }}</span>
        </template>

        <template #item.actions="{ item }">
          <div class="flex items-center gap-1">
            <button
              type="button"
              class="tw-btn-icon text-sky-600 hover:bg-sky-50"
              title="ແກ້ໄຂ"
              @click="openEdit(item)"
            >
              <UiIcon name="mdi-pencil-outline" size="18" />
            </button>
            <button
              type="button"
              class="tw-btn-icon text-red-500 hover:bg-red-50"
              title="ລຶບ"
              @click="deleteTarget = item"
            >
              <UiIcon name="mdi-delete-outline" size="18" />
            </button>
          </div>
        </template>
      </UiDataTable>
    </div>

    <!-- Create Modal -->
    <UiModal v-model="createModal" max-width="480px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ເພີ່ມຂະແໜງໃໝ່
      </div>
      <div class="space-y-4 p-6">
        <div>
          <label class="tw-label">ແຂວງ</label>
          <select v-model="createProvinceId" class="tw-input">
            <option value="">-- ເລືອກແຂວງ (ທັງໝົດ) --</option>
            <option v-for="p in provinces" :key="p.id" :value="String(p.id)">
              {{ p.province_title }}
            </option>
          </select>
        </div>
        <div>
          <label class="tw-label">ພະແນກແຂວງ</label>
          <select v-model="createDepartmentId" class="tw-input">
            <option value="">-- ເລືອກພະແນກ --</option>
            <option v-for="d in filteredCreateDepartments" :key="d.id" :value="String(d.id)">
              {{ d.title || d.department_title }}
            </option>
          </select>
        </div>
        <div>
          <label class="tw-label">ຊື່ຂະແໜງ</label>
          <input v-model="createTitle" type="text" class="tw-input" placeholder="ປ້ອນຊື່ຂະແໜງ...">
        </div>
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="createModal = false">
          ຍົກເລີກ
        </button>
        <button type="button" class="tw-btn-primary" :disabled="creating" @click="saveCreate">
          {{ creating ? 'ກຳລັງບັນທຶກ...' : 'ບັນທຶກ' }}
        </button>
      </div>
    </UiModal>

    <!-- Edit Modal -->
    <UiModal v-model="editModal" max-width="480px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ແກ້ໄຂຊື່ຂະແໜງ
      </div>
      <div class="p-6">
        <label class="tw-label">ຊື່ຂະແໜງ</label>
        <input v-model="editTitle" type="text" class="tw-input" placeholder="ຊື່ຂະແໜງ...">
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="editModal = false">
          ຍົກເລີກ
        </button>
        <button type="button" class="tw-btn-primary" :disabled="saving" @click="saveEdit">
          {{ saving ? 'ກຳລັງບັນທຶກ...' : 'ບັນທຶກ' }}
        </button>
      </div>
    </UiModal>

    <!-- Delete Modal -->
    <UiModal
      :model-value="!!deleteTarget"
      max-width="420px"
      @update:model-value="!$event && (deleteTarget = null)"
    >
      <div class="p-6 text-center">
        <h3 class="text-base font-bold text-slate-900">ຢືນຢັນການລຶບຂະແໜງ</h3>
        <p v-if="deleteTarget" class="mt-2 text-sm text-slate-500">
          ທ່ານຕ້ອງການລຶບ <strong>{{ deleteTarget.sector_title }}</strong> ບໍ່?
        </p>
        <div class="mt-6 flex items-center justify-center gap-3">
          <button type="button" class="tw-btn-ghost flex-1 border border-slate-200" @click="deleteTarget = null">
            ຍົກເລີກ
          </button>
          <button type="button" class="tw-btn-danger flex-1" :disabled="deleting" @click="confirmDelete">
            {{ deleting ? 'ກຳລັງລຶບ...' : 'ລຶບຂໍ້ມູນ' }}
          </button>
        </div>
      </div>
    </UiModal>
  </div>
</template>
