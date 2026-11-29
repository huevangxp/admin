<script setup lang="ts">
import type { DataTableHeader, UploadResponse } from '~/types'

const api = useApi()
const toast = useToast()
const route = useRoute()
const router = useRouter()
const { formatDate } = useDateFormat()

const role = useCookie<string | null>('role')

const user = ref<Record<string, any>>({})
const images = ref<File | File[] | null>(null)
const image = ref('')
const dataView = ref<Record<string, any>[]>([])
const emId = ref<string | number>('')
const deleteDialog = ref(false)
const dialogUpdate = ref(false)
const dialogEmployee = ref(false)
const did = ref<string | number>('')
const showData = ref<Record<string, any>>({})
const openDeleteData = ref(false)
const dialogCreateEmployee = ref(false)
const updateData = ref<Record<string, any>>({})
const search = ref('')
const userId = ref<string | number>('')
const title = ref('')
const items = ref<Record<string, any>[]>([])
const dataPrepare = ref<Record<string, any>[]>([])
const imageUrl = ref('')
const dialogDepartment = ref(false)
const loading = ref(false)

const headers: DataTableHeader[] = [
  {
    title: 'ລ/ດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຊື່', key: 'department_title' },
  { title: 'ວັນທີ່ສ້າງ', key: 'created_at' },
  { title: 'ຈັດການ', key: 'actions' },
  { title: 'ຈັດການສະມາຊິກ', key: 'employee' },
]

const id = computed(() => route.params.id as string)

async function getData() {
  try {
    const res = await api.get<Record<string, any>[]>('/get-all-department-prepare?status=department')
    dataPrepare.value = res ?? []
  }
  catch (err) {
    console.error(err)
  }
}

function openDelete(itemId: string | number) {
  emId.value = itemId
  openDeleteData.value = true
}

function updateEm(itemId: string | number) {
  try {
    router.push(`/ministry/departData/update/${itemId}`)
  }
  catch (error) {
    console.error(error)
  }
}

async function deleteEm() {
  try {
    await api.delete(`/delete-employee/${emId.value}`)
    toast.success('ສຳເລັດ')
    openDeleteData.value = false

    const res = await api.get<Record<string, any>[]>(
      `/employee?id=${showData.value.id}&level=2&table_name=ພະແນກ`,
    )
    dataView.value = res ?? []
  }
  catch (error) {
    console.error(error)
  }
}

async function openShowUser(item: Record<string, any>) {
  showData.value = item
  dialogEmployee.value = true
  try {
    const res = await api.get<Record<string, any>[]>(
      `/employee?id=${item.id}&level=2&table_name=ພະແນກ`,
    )
    dataView.value = res ?? []
  }
  catch (error) {
    console.error(error)
  }
}

async function seleteDepartment() {
  loading.value = true
  try {
    const res = await api.get<Record<string, any>[]>(`/select_all_department_id/${id.value}`)
    items.value = res ?? []
  }
  catch (error) {
    console.error(error)
  }
  finally {
    loading.value = false
  }
}

function openUpdate(item: Record<string, any>) {
  updateData.value = { ...item }
  dialogUpdate.value = true
}

async function updateDepartment() {
  if (!updateData.value.department_title) {
    toast.error('ຈຳເປັນ')
    return
  }
  const payload = {
    department: updateData.value.department_title,
  }
  try {
    await api.put(`/department/${updateData.value.id}`, payload)
    dialogUpdate.value = false
    toast.success('ສຳເລັດ')
    await seleteDepartment()
  }
  catch {
    toast.error('ບໍສຳເລັດ')
  }
}

async function createDepartment() {
  try {
    if (!title.value) {
      toast.error('ປ້ອນຂໍ້ມູນໃຫ້ຄົບ')
      return
    }
    const payload = {
      department_title: title.value,
      department_organization_id: id.value,
    }
    await api.post('/department', payload)
    toast.success('ສ້າງສຳເລັດ')
    dialogDepartment.value = false
    title.value = ''
    await seleteDepartment()
  }
  catch (error) {
    console.error(error)
  }
}

function openCreateEm(itemId: string | number) {
  did.value = itemId
  dialogCreateEmployee.value = true
}

async function member() {
  try {
    const payload = {
      department_id: did.value,
      profile: imageUrl.value,
      ...user.value,
    }
    await api.post('/department-menber', payload)
    toast.success('ສຳເລັດ')
    dialogCreateEmployee.value = false
  }
  catch (error) {
    console.error(error)
  }
}

function deleteUserDialog(itemId: string | number) {
  userId.value = itemId
  deleteDialog.value = true
}

async function deleteUser() {
  try {
    await api.delete(`/department/${userId.value}`)
    toast.success('ສຳເລັດ')
    deleteDialog.value = false
    await seleteDepartment()
  }
  catch {
    toast.error('ບໍ່ສາມາດລຶບໄດ້')
  }
}

async function uploadImage(files: File | File[] | null) {
  const file = Array.isArray(files) ? files[0] : files
  if (!file) return
  images.value = file
  image.value = URL.createObjectURL(file)
  const formData = new FormData()
  formData.append('file', file)
  try {
    const res = await api.post<UploadResponse>('upload', formData)
    imageUrl.value = res?.url ?? ''
  }
  catch (error) {
    console.error(error)
  }
}

function getImage() {
  document.getElementById('picture')?.click()
}

onMounted(() => {
  seleteDepartment()
  getData()
})

defineExpose({
  openCreateEm,
  member,
  uploadImage,
  getImage,
})
</script>

<template>
  <div class="w-full space-y-6 p-4 md:p-6">
    <h1 class="text-2xl font-bold text-slate-800">ຈັດການພະແນກຂອງກົມ</h1>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-md">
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
        <button type="button" class="tw-btn-danger" @click="router.back()">
          ຍົກເລິກ
        </button>
        <button
          v-if="role === 'ministry_admin' || role === 'super_admin'"
          type="button"
          class="tw-btn-outline"
          @click="dialogDepartment = true"
        >
          ສ້າງພະແນກ
        </button>
      </div>
    </div>

    <UiDataTable
      :headers="headers"
      :items="items"
      :loading="loading"
      :search="search"
      :items-per-page="10"
      no-data-text="ຍັງບໍ່ມີຂໍ້ມູນ"
    >
      <template #no-data>
        <span class="text-base font-medium text-red-600">ຍັງບໍ່ມີຂໍ້ມູນ</span>
      </template>

      <template #item.profile="{ item }">
        <img
          :src="item?.profile || '/logo.png'"
          alt="profile"
          class="h-14 w-14 rounded-full border border-slate-200 object-cover"
        >
      </template>

      <template #item.idx="{ index }">
        <span>{{ index + 1 }}</span>
      </template>

      <template #item.created_at="{ item }">
        <span>{{ formatDate(item.createdAt) }}</span>
      </template>

      <template #item.actions="{ item }">
        <div v-if="role === 'ministry_admin' || role === 'super_admin'" class="flex items-center gap-1">
          <UiTooltip text="ລຶບ" position="top">
            <button
              type="button"
              class="tw-btn-icon text-red-600 hover:bg-red-50"
              @click.stop="deleteUserDialog(item.id)"
            >
              <UiIcon name="mdi-delete" size="18" />
            </button>
          </UiTooltip>
          <UiTooltip text="ແກ້ໄຂ" position="top">
            <button
              type="button"
              class="tw-btn-icon text-primary hover:bg-primary/10"
              @click.stop="openUpdate(item)"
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
              @click.stop="openShowUser(item)"
            >
              <UiIcon name="mdi-account-group" size="18" />
            </button>
          </UiTooltip>
          <UiTooltip v-if="role === 'ministry_admin' || role === 'super_admin'" text="ສ້າງສະມາຊິກ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-green-600 hover:bg-green-50"
              @click.stop="router.push(`/ministry/departData/member/${item.id}`)"
            >
              <UiIcon name="mdi-account-multiple-plus" size="18" />
            </button>
          </UiTooltip>
        </div>
      </template>
    </UiDataTable>

    <!-- Create Department Modal -->
    <UiModal v-model="dialogDepartment" max-width="500px">
      <form @submit.prevent="createDepartment">
        <div class="bg-primary px-6 py-4 text-lg font-semibold text-white">
          ສ້າງພະແນກ
        </div>
        <div class="p-6">
          <label class="tw-label">ຊື່ພະແນກ</label>
          <input
            v-model="title"
            type="text"
            class="tw-input"
            placeholder="ຊື່ພະແນກ"
            required
          >
        </div>
        <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button type="button" class="tw-btn-danger-outline" @click="dialogDepartment = false">
            ຍົກເລິກ
          </button>
          <button type="submit" class="tw-btn-primary">
            ບັນທືກ
          </button>
        </div>
      </form>
    </UiModal>

    <!-- Update Department Modal -->
    <UiModal v-model="dialogUpdate" max-width="500px">
      <form @submit.prevent="updateDepartment">
        <div class="bg-primary px-6 py-4 text-lg font-semibold text-white">
          ອັບເດດພະແນກ
        </div>
        <div class="p-6">
          <label class="tw-label">ເລືອກພະແນກ</label>
          <input
            v-model="updateData.department_title"
            type="text"
            class="tw-input"
            placeholder="ເລືອກພະແນກ"
            required
          >
        </div>
        <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button type="button" class="tw-btn-danger-outline" @click="dialogUpdate = false">
            ຍົກເລິກ
          </button>
          <button type="submit" class="tw-btn-primary">
            ບັນທືກ
          </button>
        </div>
      </form>
    </UiModal>

    <!-- Delete Department Modal -->
    <UiModal v-model="deleteDialog" max-width="500px" :persistent="true">
      <div class="bg-primary px-6 py-4 text-lg font-semibold text-white">
        ລືມຂໍ້ມູນ
      </div>
      <div class="px-6 py-8 text-center text-slate-800">
        ທ່ານຕ້ອງການລືບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="deleteDialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteUser">
          ລືມຂໍ້ມູນ
        </button>
      </div>
    </UiModal>

    <!-- Delete Employee Modal -->
    <UiModal v-model="openDeleteData" max-width="500px" :persistent="true">
      <div class="bg-primary px-6 py-4 text-lg font-semibold text-white">
        ລືມຂໍ້ມູນ
      </div>
      <div class="px-6 py-8 text-center text-slate-800">
        ທ່ານຕ້ອງການລືບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="openDeleteData = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteEm">
          ລືມຂໍ້ມູນ
        </button>
      </div>
    </UiModal>

    <!-- Show Employee Modal -->
    <UiModal v-model="dialogEmployee" max-width="95vw">
      <div class="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
            <UiIcon name="mdi-account" size="22" color="text-white" />
          </div>
          <h2 class="text-lg font-semibold text-slate-800">
            ສະມາຊິກຂອງ {{ showData?.department_title }}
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
        <div v-if="dataView.length <= 0" class="py-12 text-center">
          <p class="text-lg font-medium text-red-600">ຍັງບໍ່ມີຂໍ້ມູນ</p>
        </div>

        <div v-else class="divide-y divide-slate-200">
          <div
            v-for="(item, index) in dataView"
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

                <div class="flex shrink-0 items-center gap-1">
                  <UiTooltip text="ລຶບ" position="top">
                    <button
                      type="button"
                      class="tw-btn-icon text-red-600 hover:bg-red-50"
                      @click.stop="openDelete(item.id)"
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
  </div>
</template>
