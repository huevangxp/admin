<script setup lang="ts">
import type { DataTableHeader, MinistryRecord, PaginatedResponse, UploadResponse } from '~/types'

const props = defineProps<{
  mode: 'ministries' | 'equivalent'
}>()

const api = useApi()
const router = useRouter()
const toast = useToast()
const role = useCookie<string | null>('role')

const items = ref<MinistryRecord[]>([])
const allDepartmentOga = ref<any[]>([])
const allEmployee = ref<any[]>([])
const loading = ref(true)
const search = ref('')

const isEquivalent = computed(() => props.mode === 'equivalent')
const canManage = computed(() => role.value === 'super_admin')

// Create / Edit modal state
const formModal = ref(false)
const isEditing = ref(false)
const editTargetId = ref<string | number | null>(null)
const saving = ref(false)
const uploading = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)
const form = ref({
  ministry_title: '',
  user_name: '',
  password: '',
  profile: '',
  role: '',
})

// Delete modal state
const deleteTarget = ref<MinistryRecord | null>(null)
const deleting = ref(false)

const headers = computed<DataTableHeader[]>(() => [
  { title: 'ລ/ດ', key: 'idx', sortable: false },
  { title: isEquivalent.value ? 'ຊື່ອົງການ' : 'ຊື່ກະຊວງ', key: 'ministry_title' },
  { title: 'ຈຳນວນກົມ', key: 'dept_count', sortable: false },
  { title: 'ພະນັກງານ', key: 'emp_count', sortable: false },
  { title: 'ສະຖານະ', key: 'status', sortable: false },
  { title: 'ຈັດການ', key: 'actions', sortable: false },
])

const EQUIVALENT_TITLES = [
  'ທະນາຄານແຫ່ງສປປລາວ',
  'ອົງການກວດກາລັດຖະບານ',
  'ຫ້ອງວ່າການລັດຖະບານ',
]

function matchesEquivalent(item: MinistryRecord): boolean {
  return EQUIVALENT_TITLES.includes(item.ministry_title ?? '') || item.role === 'equivalent_admin'
}

function moveDepartment(id: string | number) {
  router.push(`/ministry/department/${id}`)
}

function getDeptCount(ministryId: string | number): number {
  return allDepartmentOga.value.filter(d => d.ministry_id == ministryId).length
}

function getEmployeeCount(ministryId: string | number): number {
  const deptIds = new Set(allDepartmentOga.value.filter(d => d.ministry_id == ministryId).map(d => d.id))
  return allEmployee.value.filter(
    e => deptIds.has(e.from_db_id) || (e.from_db_id == ministryId && e.table_name === 'ກະຊວງ'),
  ).length
}

const filteredItems = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return items.value
  return items.value.filter(m => String(m.ministry_title || '').toLowerCase().includes(q))
})

function openCreate() {
  isEditing.value = false
  editTargetId.value = null
  form.value = {
    ministry_title: '',
    user_name: '',
    password: '',
    profile: '',
    role: isEquivalent.value ? 'equivalent_admin' : 'ministry_admin',
  }
  formModal.value = true
}

function openEdit(item: MinistryRecord) {
  isEditing.value = true
  editTargetId.value = item.id
  form.value = {
    ministry_title: item.ministry_title || '',
    user_name: item.user_name || '',
    password: '',
    profile: item.profile || '',
    role: item.role || (isEquivalent.value ? 'equivalent_admin' : 'ministry_admin'),
  }
  formModal.value = true
}

async function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploading.value = true
  try {
    const formData = new FormData()
    formData.append('file', file)
    const res = await api.post<UploadResponse>('/upload', formData)
    if (res?.url) {
      form.value.profile = res.url
    }
  }
  catch (err) {
    console.error(err)
    toast.error('ອັບໂຫຼດຮູບພາບບໍ່ສຳເລັດ')
  }
  finally {
    uploading.value = false
  }
}

async function saveForm() {
  const title = form.value.ministry_title.trim()
  const userName = form.value.user_name.trim()
  const password = form.value.password.trim()
  if (!title || !userName) {
    toast.error('ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບ')
    return
  }
  if (!isEditing.value && !password) {
    toast.error('ກະລຸນາປ້ອນລະຫັດຜ່ານ')
    return
  }

  saving.value = true
  try {
    const payload: Record<string, any> = {
      ministry_title: title,
      user_name: userName,
      profile: form.value.profile || '/logo.png',
      role: form.value.role || (isEquivalent.value ? 'equivalent_admin' : 'ministry_admin'),
    }
    if (password) {
      payload.password = password
    }

    if (isEditing.value && editTargetId.value) {
      await api.put(`/update-ministry/${editTargetId.value}`, payload)
      toast.success('ອັບເດດຂໍ້ມູນສຳເລັດ')
    }
    else {
      await api.post('/ministry', payload)
      toast.success('ເພີ່ມຂໍ້ມູນສຳເລັດ')
    }
    formModal.value = false
    await getData()
  }
  catch (err) {
    console.error(err)
    toast.error(isEditing.value ? 'ອັບເດດຂໍ້ມູນບໍ່ສຳເລັດ' : 'ເພີ່ມຂໍ້ມູນບໍ່ສຳເລັດ')
  }
  finally {
    saving.value = false
  }
}

async function confirmDelete() {
  if (!deleteTarget.value?.id) return
  deleting.value = true
  try {
    await api.delete(`/ministry/${deleteTarget.value.id}`)
    toast.success('ລຶບຂໍ້ມູນສຳເລັດ')
    deleteTarget.value = null
    await getData()
  }
  catch (err) {
    console.error(err)
    toast.error('ລຶບຂໍ້ມູນບໍ່ສຳເລັດ')
  }
  finally {
    deleting.value = false
  }
}

async function getData() {
  loading.value = true
  try {
    const [ministryRes, deptRes, empRes] = await Promise.allSettled([
      api.get<PaginatedResponse<MinistryRecord>>('/ministryData'),
      api.get<any[]>('/departmentOga'),
      api.get<any[]>('/employee-report'),
    ])

    const data = ministryRes.status === 'fulfilled' ? (ministryRes.value?.rows ?? []) : []
    allDepartmentOga.value = deptRes.status === 'fulfilled' && Array.isArray(deptRes.value) ? deptRes.value : []
    allEmployee.value = empRes.status === 'fulfilled' && Array.isArray(empRes.value) ? empRes.value : []

    items.value = isEquivalent.value
      ? data.filter(item => matchesEquivalent(item))
      : data.filter(item => !matchesEquivalent(item))
  }
  catch (err) {
    console.error(err)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  getData()
})
</script>

<template>
  <div class="space-y-6">
    <UiPageHeader
      :title="isEquivalent ? 'ອົງການທຽບເທົ່າກະຊວງ' : 'ກົມຈັດຕັ້ງຂັ້ນສູນກາງ (ກະຊວງ)'"
      :subtitle="isEquivalent
        ? 'Equivalent Organizations Directory — ທະນາຄານແຫ່ງ ສປປ ລາວ, ອົງການກວດກາລັດຖະບານ, ຫ້ອງວ່າການລັດຖະບານ'
        : 'Central Government Ministries Directory'"
      :icon="isEquivalent ? 'mdi-domain' : 'mdi-bank-outline'"
      :breadcrumbs="[{ label: isEquivalent ? 'ອົງການທຽບເທົ່າກະຊວງ' : 'ຂໍ້ມູນຂອງກະຊວງ' }]"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary-dark ring-1 ring-inset ring-primary/20"
          >
            ທັງໝົດ {{ filteredItems.length }} {{ isEquivalent ? 'ອົງການ' : 'ກະຊວງ' }}
          </span>
          <button
            v-if="canManage"
            type="button"
            class="tw-btn-primary inline-flex items-center gap-1.5 text-xs"
            @click="openCreate"
          >
            <UiIcon name="mdi-plus" size="16" />
            <span>{{ isEquivalent ? 'ເພີ່ມອົງການ' : 'ເພີ່ມກະຊວງ' }}</span>
          </button>
        </div>
      </template>
    </UiPageHeader>

    <div class="tw-card p-4">
      <div class="relative w-full sm:max-w-md">
        <UiIcon name="mdi-magnify" size="18" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
        <input
          v-model="search"
          type="text"
          :placeholder="isEquivalent ? 'ຄົ້ນຫາອົງການ...' : 'ຄົ້ນຫາກະຊວງ...'"
          class="tw-input pl-9"
        >
      </div>
    </div>

    <div class="tw-card overflow-hidden">
      <UiDataTable
        :headers="headers"
        :items="filteredItems"
        :loading="loading"
        :items-per-page="20"
        :no-data-text="isEquivalent ? 'ບໍ່ພົບຂໍ້ມູນອົງການ' : 'ບໍ່ພົບຂໍ້ມູນກະຊວງ'"
        @click:row="(_, { item }) => moveDepartment(item.id)"
      >
        <template #item.idx="{ index }">
          <span class="font-medium text-slate-500">{{ index + 1 }}</span>
        </template>

        <template #item.ministry_title="{ item }">
          <div class="flex items-center gap-3">
            <img
              :src="item.profile || '/logo.png'"
              alt="Emblem"
              class="h-9 w-9 shrink-0 rounded-full border border-slate-200 bg-white object-cover p-0.5"
            >
            <div>
              <p class="font-semibold text-slate-800">
                {{ item.ministry_title }}
              </p>
              <p class="text-[11px] text-slate-400">
                {{ isEquivalent ? 'Equivalent Organization • Lao PDR' : 'Central Ministry • Lao PDR' }}
              </p>
            </div>
          </div>
        </template>

        <template #item.dept_count="{ item }">
          <span class="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary-dark">
            {{ getDeptCount(item.id) }} ກົມ
          </span>
        </template>

        <template #item.emp_count="{ item }">
          <span class="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            {{ getEmployeeCount(item.id) }} ຄົນ
          </span>
        </template>

        <template #item.status>
          <span class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Active
          </span>
        </template>

        <template #item.actions="{ item }">
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-semibold text-primary-dark transition hover:bg-primary hover:text-white cursor-pointer"
              @click.stop="moveDepartment(item.id)"
            >
              <span>ເບິ່ງກົມ</span>
              <UiIcon name="mdi-arrow-right" size="15" />
            </button>
            <button
              v-if="canManage"
              type="button"
              class="tw-btn-icon text-sky-600 hover:bg-sky-50"
              title="ແກ້ໄຂ"
              @click.stop="openEdit(item)"
            >
              <UiIcon name="mdi-pencil-outline" size="18" />
            </button>
            <button
              v-if="canManage"
              type="button"
              class="tw-btn-icon text-red-500 hover:bg-red-50"
              title="ລຶບ"
              @click.stop="deleteTarget = item"
            >
              <UiIcon name="mdi-delete-outline" size="18" />
            </button>
          </div>
        </template>
      </UiDataTable>
    </div>

    <!-- Create / Edit Modal -->
    <UiModal v-model="formModal" max-width="520px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        {{ isEditing
          ? (isEquivalent ? 'ແກ້ໄຂຂໍ້ມູນອົງການ' : 'ແກ້ໄຂຂໍ້ມູນກະຊວງ')
          : (isEquivalent ? 'ເພີ່ມອົງການທຽບເທົ່າກະຊວງ' : 'ເພີ່ມກະຊວງໃໝ່') }}
      </div>
      <div class="space-y-4 p-6">
        <div class="flex flex-col items-center gap-2">
          <input
            ref="fileInputRef"
            type="file"
            accept="image/*"
            class="hidden"
            @change="onFileChange"
          >
          <button
            type="button"
            class="relative h-24 w-24 overflow-hidden rounded-full border-2 border-slate-200 bg-slate-50 shadow-sm transition hover:opacity-90 cursor-pointer"
            @click="fileInputRef?.click()"
          >
            <img
              :src="form.profile || '/logo.png'"
              alt="Emblem"
              class="h-full w-full object-cover"
            >
            <span
              v-if="uploading"
              class="absolute inset-0 flex items-center justify-center bg-slate-900/50 text-[11px] font-semibold text-white"
            >
              ກຳລັງອັບໂຫຼດ...
            </span>
          </button>
          <span class="text-xs text-slate-400">ກົດເພື່ອເລືອກໂລໂກ້ (ທາງເລືອກ)</span>
        </div>

        <div>
          <label class="tw-label">{{ isEquivalent ? 'ຊື່ອົງການ' : 'ຊື່ກະຊວງ' }}</label>
          <input
            v-model="form.ministry_title"
            type="text"
            class="tw-input"
            :placeholder="isEquivalent ? 'ປ້ອນຊື່ອົງການ...' : 'ປ້ອນຊື່ກະຊວງ...'"
          >
        </div>

        <div>
          <label class="tw-label">ຊື່ຜູ້ໃຊ້ (Username)</label>
          <input
            v-model="form.user_name"
            type="text"
            class="tw-input"
            placeholder="ປ້ອນຊື່ຜູ້ໃຊ້..."
          >
        </div>

        <div>
          <label class="tw-label">
            ລະຫັດຜ່ານ
            <span v-if="isEditing" class="text-xs font-normal text-slate-400">(ປ່ອຍວ່າງໄວ້ຖ້າບໍ່ຕ້ອງການປ່ຽນ)</span>
          </label>
          <input
            v-model="form.password"
            type="password"
            class="tw-input"
            :placeholder="isEditing ? 'ລະຫັດຜ່ານໃໝ່ (ທາງເລືອກ)...' : 'ປ້ອນລະຫັດຜ່ານ...'"
          >
        </div>
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="formModal = false">
          ຍົກເລີກ
        </button>
        <button type="button" class="tw-btn-primary" :disabled="saving || uploading" @click="saveForm">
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
        <h3 class="text-base font-bold text-slate-900">
          {{ isEquivalent ? 'ຢືນຢັນການລຶບອົງການ' : 'ຢືນຢັນການລຶບກະຊວງ' }}
        </h3>
        <p v-if="deleteTarget" class="mt-2 text-sm text-slate-500">
          ທ່ານຕ້ອງການລຶບ <strong>{{ deleteTarget.ministry_title }}</strong> ບໍ່?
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
