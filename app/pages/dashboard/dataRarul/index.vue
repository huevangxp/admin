<script setup lang="ts">
import type { DataTableHeader, UploadResponse } from '~/types'

const router = useRouter()
const api = useApi()
const toast = useToast()
const provinceStore = useProvinceStore()
const { formatDate } = useDateFormat()

const dialog = ref(false)
const province = ref('')
const image = ref('')
const search = ref('')
const provinceData = ref<Record<string, any>>({})
const dialogDelete = ref(false)
const dataUdate = ref<Record<string, any>>({})
const imageUrl = ref('')
const loading = ref(false)
const dialogUdate = ref(false)
const empModal = ref(false)
const empEntityId = ref<string | number>('')
const empEntityTitle = ref('')

const headers: DataTableHeader[] = [
  {
    title: 'ລ/ດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຮູບພາບ', key: 'profile' },
  { title: 'ຊື່ແຂວງ', key: 'province_title' },
  { title: 'ວັນທີສ້າງ', key: 'createdAt' },
  { title: 'ຂໍ້ມູນຍ່ອຍ', key: 'btn', sortable: false },
  { title: 'ຈັດການສະມາຊິກ', key: 'employee', align: 'center', sortable: false },
  { title: 'ຈັດການ', key: 'actions', align: 'center', sortable: false },
]

function openEmployees(item: Record<string, any>, mode: 'list' | 'create' = 'list') {
  if (mode === 'create') {
    router.push({
      path: '/employee/create',
      query: { entityId: String(item.id), level: '0', tableName: 'ແຂວງ', title: item.province_title || '' },
    })
    return
  }
  empEntityId.value = item.id
  empEntityTitle.value = item.province_title || ''
  empModal.value = true
}

const chooseProvince = computed(() => provinceStore.address)

async function fetchProvinces() {
  try {
    const res = await api.get<Record<string, any>>('/province')
    provinceData.value = res || {}
  }
  catch (err) {
    console.error(err)
  }
}

onMounted(() => {
  provinceStore.getAllProvince()
  fetchProvinces()
})

function createCity(item: Record<string, any>) {
  router.push(`/rural/city/data?id=${item.id}&pid=${item.pid}`)
}

function moveCreateDepartment(item: Record<string, any>) {
  router.push(`/dashboard/department/${item.id}`)
}

function openUdate(item: Record<string, any>) {
  dataUdate.value = { ...item }
  image.value = ''
  imageUrl.value = ''
  dialogUdate.value = true
}

function openDelete(item: Record<string, any>) {
  dataUdate.value = item
  dialogDelete.value = true
}

async function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  loading.value = true
  image.value = URL.createObjectURL(file)
  const formData = new FormData()
  formData.append('file', file)
  try {
    const res = await api.post<UploadResponse>('upload', formData)
    imageUrl.value = res?.url || ''
  }
  catch (err) {
    console.error(err)
  }
  finally {
    loading.value = false
  }
}

function getImage(elementId: string) {
  document.getElementById(elementId)?.click()
}

async function updateProvince() {
  try {
    const matched = (chooseProvince.value || []).find(
      (p: any) => p.pn === dataUdate.value.province_title,
    )
    const payload = {
      province_title: matched ? matched.pn : dataUdate.value.province_title,
      pid: matched ? matched.pid : dataUdate.value.pid,
      profile: imageUrl.value === '' ? dataUdate.value.profile : imageUrl.value,
    }
    await api.put(`/province/${dataUdate.value.id}`, payload)
    dialogUdate.value = false
    toast.success('ສຳເລັດ')
    await fetchProvinces()
  }
  catch (err) {
    console.error(err)
  }
}

async function createProvince() {
  try {
    if (!province.value || !imageUrl.value) {
      return toast.error('ກະລຸນາເລືອກຂໍ້ມູນໃຫ້ຄົບ')
    }
    const payload = {
      province_title: province.value,
      pid: (provinceData.value.count || 0) + 1,
      profile: imageUrl.value,
    }
    await api.post('/province', payload)
    dialog.value = false
    toast.success('ສຳເລັດ')
    imageUrl.value = ''
    image.value = ''
    province.value = ''
    await fetchProvinces()
  }
  catch (error) {
    console.error(error)
  }
}

async function deleteData() {
  try {
    await api.delete(`/province/${dataUdate.value.id}`)
    toast.success('ລຶບຂໍ້ມູນສຳເລັດ')
    dialogDelete.value = false
    await fetchProvinces()
  }
  catch {
    toast.error('ລຶບບໍ່ສຳເລັດ')
  }
}
</script>

<template>
  <div class="space-y-6">
    <UiPageHeader
      title="ຈັດການຂໍ້ມູນແຂວງ"
      icon="mdi-map-marker-radius-outline"
      :breadcrumbs="[{ label: 'ຈັດການຂໍ້ມູນພື້ນຖານ' }, { label: 'ຂໍ້ມູນແຂວງ' }]"
    >
      <template #actions>
        <button type="button" class="tw-btn-danger" @click="router.back()">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-outline" @click="dialog = true">
          ສ້າງແຂວງ
        </button>
      </template>
    </UiPageHeader>

    <div class="relative w-full sm:max-w-md">
      <input
        v-model="search"
        type="text"
        placeholder="ຄົ້ນຫາ admin ທ້ອງຖີ້ມ"
        class="tw-input pr-10"
      >
      <span class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">
        <UiIcon name="mdi-magnify" size="18" />
      </span>
    </div>

    <UiDataTable
      :headers="headers"
      :items="provinceData?.rows || []"
      :items-per-page="10"
      :search="search"
    >
      <template #item.profile="{ item }">
        <img
          :src="item?.profile || '/logo.png'"
          alt="profile"
          class="h-14 w-14 rounded-full border border-slate-200 object-cover"
        >
      </template>
      <template #item.idx="{ index }">
        {{ index + 1 }}
      </template>
      <template #item.createdAt="{ item }">
        {{ formatDate(item.createdAt) }}
      </template>
      <template #item.btn="{ item }">
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="tw-btn-outline px-3 py-1 text-xs"
            @click.stop="moveCreateDepartment(item)"
          >
            ພະແນກ
          </button>
          <button
            type="button"
            class="tw-btn-outline px-3 py-1 text-xs"
            @click.stop="createCity(item)"
          >
            ເມືອງ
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
          <button
            type="button"
            class="tw-btn-icon text-red-600 hover:bg-red-50"
            @click.stop="openDelete(item)"
          >
            <UiIcon name="mdi-delete" size="18" />
          </button>
          <button
            type="button"
            class="tw-btn-icon text-primary hover:bg-primary/10"
            @click.stop="openUdate(item)"
          >
            <UiIcon name="mdi-pencil" size="18" />
          </button>
        </div>
      </template>
    </UiDataTable>

    <UiModal v-model="dialog" max-width="500px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ສ້າງແຂວງ
      </div>
      <div class="space-y-5 p-6">
        <input
          id="picture-create"
          type="file"
          accept="image/*"
          class="hidden"
          @change="onFileChange"
        >
        <div class="flex justify-center">
          <button
            type="button"
            class="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-2 border-primary/30 bg-primary text-white transition hover:opacity-90 cursor-pointer"
            @click="getImage('picture-create')"
          >
            <img v-if="image && loading" src="/loading.gif" alt="profile" class="h-full w-full object-cover">
            <img v-else-if="image" :src="image" alt="profile" class="h-full w-full object-cover">
            <UiIcon v-else name="mdi-file-image-plus-outline" size="60" color="text-white" />
          </button>
        </div>

        <div>
          <label class="tw-label">ປ້ອນຊື່ແຂວງ</label>
          <input
            v-model="province"
            type="text"
            placeholder="ປ້ອນຊື່ແຂວງ"
            class="tw-input"
          >
        </div>
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="dialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="createProvince()">
          ສ້າງແຂວງ
        </button>
      </div>
    </UiModal>

    <UiModal v-model="dialogUdate" max-width="500px">
      <div class="border-b border-slate-200 px-5 py-3.5 text-base font-semibold text-slate-800">
        ອັບເດດແຂວງ
      </div>
      <div class="space-y-5 p-6">
        <input
          id="picture-update"
          type="file"
          accept="image/*"
          class="hidden"
          @change="onFileChange"
        >
        <div class="flex justify-center">
          <button
            type="button"
            class="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-2 border-primary bg-primary transition hover:opacity-90 cursor-pointer"
            @click="getImage('picture-update')"
          >
            <img v-if="image && loading" src="/loading.gif" alt="profile" class="h-full w-full object-cover">
            <img v-else-if="image" :src="image" alt="profile" class="h-full w-full object-cover">
            <img v-else :src="dataUdate.profile || '/logo.png'" alt="profile" class="h-full w-full object-cover">
          </button>
        </div>

        <div>
          <label class="tw-label">ເລືອກແຂວງ</label>
          <select v-model="dataUdate.province_title" class="tw-input">
            <option value="" disabled>ເລືອກແຂວງ</option>
            <option
              v-for="item in chooseProvince || []"
              :key="item.pid ?? item.pn"
              :value="item.pn"
            >
              {{ item.pn }}
            </option>
          </select>
        </div>
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="dialogUdate = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="updateProvince()">
          ສ້າງກົມ
        </button>
      </div>
    </UiModal>

    <!-- delete data province -->
    <UiModal v-model="dialogDelete" max-width="500px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ລຶບແຂວງ
      </div>
      <div class="px-6 py-6 text-center text-slate-800">
        ທ່ານຕ້ອງການລືບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="dialogDelete = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteData">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>

    <UiEmployeeManagerModal
      v-model="empModal"
      :entity-id="empEntityId"
      :entity-title="empEntityTitle"
      level="0"
      table-name="ແຂວງ"
      :can-manage="true"
    />
  </div>
</template>
