<script setup lang="ts">
import type { DataTableHeader, UploadResponse } from '~/types'

const api = useApi()
const router = useRouter()
const toast = useToast()
const provinceStore = useProvinceStore()
const { selectProvince } = useRuralNav()
const role = useCookie<string | null>('role')

const search = ref('')
const allRuralDepts = ref<any[]>([])
const allCities = ref<any[]>([])

const canManage = computed(() => role.value === 'super_admin' || role.value === 'rural_admin')

// Create / Edit modal state
const formModal = ref(false)
const isEditing = ref(false)
const editTargetId = ref<string | number | null>(null)
const saving = ref(false)
const uploading = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)
const form = ref({
  province_title: '',
  pid: '',
  profile: '',
})

// Delete modal state
const deleteTarget = ref<any | null>(null)
const deleting = ref(false)

const headers: DataTableHeader[] = [
  { title: 'ລ/ດ', key: 'idx', sortable: false },
  { title: 'ແຂວງ / ນະຄອນຫຼວງ', key: 'province_title' },
  { title: 'ຈຳນວນພະແນກ', key: 'dept_count', sortable: false },
  { title: 'ຈຳນວນເມືອງ', key: 'city_count', sortable: false },
  { title: 'ສະຖານະ', key: 'status', sortable: false },
  { title: 'ຈັດການ', key: 'actions', sortable: false },
]

const province = computed(() => provinceStore.province)
const loading = computed(() => provinceStore.loading)

const filteredProvinces = computed(() => {
  const rows: any[] = province.value?.rows ?? []
  const q = search.value.trim().toLowerCase()
  if (!q) return rows
  return rows.filter(p => String(p.province_title || '').toLowerCase().includes(q))
})

function getDeptCount(provinceId: string | number): number {
  return allRuralDepts.value.filter(d => d.province_id == provinceId).length
}

function getCityCount(provinceId: string | number): number {
  return allCities.value.filter(c => c.province_id == provinceId).length
}

async function moveDepartment(data: any) {
  await selectProvince({
    id: data.id,
    pid: data.pid ?? data.id,
    province_title: data.province_title,
    profile: data.profile,
  })
  router.push(`/rural/department/${data.id}`)
}

async function moveCity(data: any) {
  await selectProvince({
    id: data.id,
    pid: data.pid ?? data.id,
    province_title: data.province_title,
    profile: data.profile,
  })
  router.push(`/rural/city/data?id=${data.id}&pid=${data.pid ?? data.id}`)
}

function openCreate() {
  isEditing.value = false
  editTargetId.value = null
  form.value = {
    province_title: '',
    pid: '',
    profile: '',
  }
  formModal.value = true
}

function openEdit(item: any) {
  isEditing.value = true
  editTargetId.value = item.id
  form.value = {
    province_title: item.province_title || '',
    pid: item.pid != null ? String(item.pid) : '',
    profile: item.profile || '',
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

async function refreshProvinces() {
  await Promise.all([
    provinceStore.getProvince(),
    provinceStore.getAllProvince(),
  ])
}

async function saveForm() {
  const title = form.value.province_title.trim()
  const pid = form.value.pid.trim()
  if (!title || !pid) {
    toast.error('ກະລຸນາປ້ອນຊື່ແຂວງ ແລະ ລະຫັດແຂວງ')
    return
  }

  saving.value = true
  try {
    const payload = {
      province_title: title,
      pid,
      profile: form.value.profile || '/logo.png',
    }

    if (isEditing.value && editTargetId.value) {
      await api.put(`/province/${editTargetId.value}`, payload)
      toast.success('ອັບເດດຂໍ້ມູນແຂວງສຳເລັດ')
    }
    else {
      await api.post('/province', payload)
      toast.success('ເພີ່ມແຂວງໃໝ່ສຳເລັດ')
    }
    formModal.value = false
    await refreshProvinces()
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
    await api.delete(`/province/${deleteTarget.value.id}`)
    toast.success('ລຶບຂໍ້ມູນແຂວງສຳເລັດ')
    deleteTarget.value = null
    await refreshProvinces()
  }
  catch (err) {
    console.error(err)
    toast.error('ລຶບຂໍ້ມູນບໍ່ສຳເລັດ')
  }
  finally {
    deleting.value = false
  }
}

onMounted(async () => {
  provinceStore.getProvince()
  provinceStore.getAllProvince()
  const [deptsRes, citiesRes] = await Promise.allSettled([
    api.get<any[]>('/reports-provinces-department'),
    api.get<any[]>('/reports-city'),
  ])
  allRuralDepts.value = deptsRes.status === 'fulfilled' && Array.isArray(deptsRes.value) ? deptsRes.value : []
  allCities.value = citiesRes.status === 'fulfilled' && Array.isArray(citiesRes.value) ? citiesRes.value : []
})
</script>

<template>
  <div class="space-y-6">
    <UiPageHeader
      title="ກົມຈັດຕັ້ງຂັ້ນທ້ອງຖີ່ນ"
      subtitle="Provincial &amp; Capital Administration Directory — ແຂວງ ແລະ ນະຄອນຫຼວງ"
      icon="mdi-map-marker-radius-outline"
      :breadcrumbs="[{ label: 'ກົມຈັດຕັ້ງຂັ້ນທ້ອງຖີ່ນ' }]"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary-dark ring-1 ring-primary/20">
            ທັງໝົດ {{ filteredProvinces.length }} ແຂວງ
          </span>
          <button
            v-if="canManage"
            type="button"
            class="tw-btn-primary inline-flex items-center gap-1.5 text-xs"
            @click="openCreate"
          >
            <UiIcon name="mdi-plus" size="16" />
            <span>ເພີ່ມແຂວງ</span>
          </button>
        </div>
      </template>
    </UiPageHeader>

    <div class="tw-card p-4">
      <div class="relative w-full sm:max-w-md">
        <UiIcon name="mdi-magnify" size="18" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
        <input v-model="search" type="text" placeholder="ຄົ້ນຫາແຂວງ..." class="tw-input pl-9">
      </div>
    </div>

    <div class="tw-card overflow-hidden">
      <UiDataTable
        :headers="headers"
        :items="filteredProvinces"
        :loading="loading && !province?.rows?.length"
        :items-per-page="20"
        no-data-text="ບໍ່ພົບຂໍ້ມູນແຂວງ"
        @click:row="(_, { item }) => moveDepartment(item)"
      >
        <template #item.idx="{ index }">
          <span class="font-medium text-slate-500">{{ index + 1 }}</span>
        </template>

        <template #item.province_title="{ item }">
          <div class="flex items-center gap-3">
            <img
              :src="item.profile || '/logo.png'"
              alt="Province Emblem"
              class="h-9 w-9 shrink-0 rounded-full border border-slate-200 bg-white object-cover p-0.5"
            >
            <div>
              <p class="font-semibold text-slate-800">
                {{ item.province_title }}
              </p>
              <p class="text-[11px] text-slate-400">
                Provincial Administration • Lao PDR
              </p>
            </div>
          </div>
        </template>

        <template #item.dept_count="{ item }">
          <span class="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary-dark">
            {{ getDeptCount(item.id) }} ພະແນກ
          </span>
        </template>

        <template #item.city_count="{ item }">
          <span class="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            {{ getCityCount(item.id) }} ເມືອງ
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
              @click.stop="moveDepartment(item)"
            >
              <UiIcon name="mdi-domain" size="15" />
              <span>ພະແນກແຂວງ</span>
            </button>
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-700 hover:text-white cursor-pointer"
              @click.stop="moveCity(item)"
            >
              <UiIcon name="mdi-city-variant-outline" size="15" />
              <span>ເມືອງ</span>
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
    <UiModal v-model="formModal" max-width="480px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        {{ isEditing ? 'ແກ້ໄຂຂໍ້ມູນແຂວງ' : 'ເພີ່ມແຂວງໃໝ່' }}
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
              alt="Province Emblem"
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
          <label class="tw-label">ຊື່ແຂວງ / ນະຄອນຫຼວງ</label>
          <input
            v-model="form.province_title"
            type="text"
            class="tw-input"
            placeholder="ປ້ອນຊື່ແຂວງ..."
          >
        </div>

        <div>
          <label class="tw-label">ລະຫັດແຂວງ (PID)</label>
          <input
            v-model="form.pid"
            type="text"
            class="tw-input"
            placeholder="ເຊັ່ນ: 1, 2, 6..."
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
        <h3 class="text-base font-bold text-slate-900">ຢືນຢັນການລຶບແຂວງ</h3>
        <p v-if="deleteTarget" class="mt-2 text-sm text-slate-500">
          ທ່ານຕ້ອງການລຶບ <strong>{{ deleteTarget.province_title }}</strong> ບໍ່?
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
