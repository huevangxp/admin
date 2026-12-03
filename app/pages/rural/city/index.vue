<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const api = useApi()
const toast = useToast()
const { formatDate } = useDateFormat()
const role = useCookie<string | null>('role')

const loading = ref(true)
const districts = ref<any[]>([])
const provinces = ref<any[]>([])
const search = ref('')
const selectedProvinceId = ref('')

const canManage = computed(() => role.value === 'super_admin' || role.value === 'rural_admin')

// Create modal
const createModal = ref(false)
const createProvinceId = ref('')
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
    { title: 'ຊື່ເມືອງ', key: 'title' },
    { title: 'ແຂວງ', key: 'province_title' },
    { title: 'ວັນທີສ້າງ', key: 'created_at' },
  ]
  if (canManage.value) {
    base.push({ title: 'ຈັດການ', key: 'actions', sortable: false })
  }
  return base
})

function normalizeList(res: any): any[] {
  if (Array.isArray(res)) return res
  if (Array.isArray(res?.rows)) return res.rows
  return []
}

async function fetchData() {
  loading.value = true
  try {
    const [distRes, provRes] = await Promise.all([
      api.get<any>('/district-all'),
      api.get<any>('/province'),
    ])
    districts.value = normalizeList(distRes)
    provinces.value = normalizeList(provRes)
  }
  catch (err) {
    console.error(err)
    toast.error('ໂຫຼດຂໍ້ມູນເມືອງບໍ່ສຳເລັດ')
  }
  finally {
    loading.value = false
  }
}

const filteredDistricts = computed(() => {
  let list = districts.value
  if (selectedProvinceId.value) {
    list = list.filter(d => String(d.province_id || '') === selectedProvinceId.value)
  }
  const q = search.value.trim().toLowerCase()
  if (q) {
    list = list.filter(d =>
      `${d.title || ''} ${d.province_title || ''}`
        .toLowerCase()
        .includes(q),
    )
  }
  return list
})

function openCreate() {
  createProvinceId.value = selectedProvinceId.value || ''
  createTitle.value = ''
  createModal.value = true
}

async function saveCreate() {
  if (!createProvinceId.value || !createTitle.value.trim()) {
    toast.error('ກະລຸນາເລືອກແຂວງ ແລະ ປ້ອນຊື່ເມືອງ')
    return
  }
  const selectedProv = provinces.value.find(p => String(p.id) === createProvinceId.value)
  creating.value = true
  try {
    await api.post('/district', {
      province_id: createProvinceId.value,
      pid: selectedProv?.pid ?? createProvinceId.value,
      title: createTitle.value.trim(),
    })
    toast.success('ເພີ່ມຂໍ້ມູນເມືອງສຳເລັດ')
    createModal.value = false
    await fetchData()
  }
  catch (err) {
    console.error(err)
    toast.error('ເພີ່ມຂໍ້ມູນເມືອງບໍ່ສຳເລັດ')
  }
  finally {
    creating.value = false
  }
}

function openEdit(item: any) {
  editTarget.value = item
  editTitle.value = item.title || ''
  editModal.value = true
}

async function saveEdit() {
  if (!editTarget.value?.id || !editTitle.value.trim()) return
  saving.value = true
  try {
    await api.put(`/district/${editTarget.value.id}`, {
      title: editTitle.value.trim(),
    })
    toast.success('ອັບເດດຂໍ້ມູນເມືອງສຳເລັດ')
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
    await api.delete(`/district/${deleteTarget.value.id}`)
    toast.success('ລຶບຂໍ້ມູນເມືອງສຳເລັດ')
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
      title="ຂໍ້ມູນເມືອງທັງໝົດ"
      subtitle="ລວມຂໍ້ມູນເມືອງທັງໝົດໃນຂັ້ນທ້ອງຖີ່ນ"
      icon="mdi-city-variant-outline"
      :breadcrumbs="[{ label: 'ຂໍ້ມູນເມືອງ' }]"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary-dark ring-1 ring-primary/20">
            ທັງໝົດ {{ filteredDistricts.length }} ເມືອງ
          </span>
          <button
            v-if="canManage"
            type="button"
            class="tw-btn-primary inline-flex items-center gap-1.5 text-xs"
            @click="openCreate"
          >
            <UiIcon name="mdi-plus" size="16" />
            <span>ເພີ່ມເມືອງ</span>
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
            placeholder="ຄົ້ນຫາຊື່ເມືອງ, ແຂວງ..."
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
        :items="filteredDistricts"
        :loading="loading"
        :items-per-page="15"
        no-data-text="ບໍ່ພົບຂໍ້ມູນເມືອງ"
      >
        <template #item.idx="{ index }">
          <span class="font-medium text-slate-500">{{ index + 1 }}</span>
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
        ເພີ່ມເມືອງໃໝ່
      </div>
      <div class="space-y-4 p-6">
        <div>
          <label class="tw-label">ແຂວງ</label>
          <select v-model="createProvinceId" class="tw-input">
            <option value="">-- ເລືອກແຂວງ --</option>
            <option v-for="p in provinces" :key="p.id" :value="String(p.id)">
              {{ p.province_title }}
            </option>
          </select>
        </div>
        <div>
          <label class="tw-label">ຊື່ເມືອງ</label>
          <input v-model="createTitle" type="text" class="tw-input" placeholder="ປ້ອນຊື່ເມືອງ...">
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
        ແກ້ໄຂຊື່ເມືອງ
      </div>
      <div class="p-6">
        <label class="tw-label">ຊື່ເມືອງ</label>
        <input v-model="editTitle" type="text" class="tw-input" placeholder="ຊື່ເມືອງ...">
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
        <h3 class="text-base font-bold text-slate-900">ຢືນຢັນການລຶບເມືອງ</h3>
        <p v-if="deleteTarget" class="mt-2 text-sm text-slate-500">
          ທ່ານຕ້ອງການລຶບ <strong>{{ deleteTarget.title }}</strong> ບໍ່?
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
