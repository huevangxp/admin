<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const router = useRouter()
const api = useApi()
const toast = useToast()
const { formatDate } = useDateFormat()

const dialog = ref(false)
const role = ref('')
const search = ref('')
const provinceData = ref<any[]>([])
const dialogDelete = ref(false)
const dataUdate = ref<Record<string, any>>({})
const dialogUdate = ref(false)

const headers: DataTableHeader[] = [
  {
    title: 'ລ/ດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ສິດ', key: 'role_title' },
  { title: 'ວັນທີສ້າງ', key: 'createdAt' },
  { title: 'ຈັດການ', key: 'actions', sortable: false },
]

async function fetchRoles() {
  try {
    const res = await api.get<any[]>('/select-roles')
    provinceData.value = res || []
  }
  catch (err) {
    console.error(err)
  }
}

onMounted(() => {
  fetchRoles()
})

function openUdate(item: Record<string, any>) {
  dataUdate.value = { ...item }
  dialogUdate.value = true
}

function openDelete(item: Record<string, any>) {
  dataUdate.value = item
  dialogDelete.value = true
}

async function updateProvince() {
  try {
    const payload = {
      role_title: dataUdate.value.role_title,
    }
    await api.put(`/update-role/${dataUdate.value.id}`, payload)
    dialogUdate.value = false
    toast.success('ສຳເລັດ')
    await fetchRoles()
  }
  catch (err) {
    console.error(err)
  }
}

async function createRole() {
  try {
    if (!role.value) {
      return toast.error('ກະລຸນາເລືອກຂໍ້ມູນໃຫ້ຄົບ')
    }
    const payload = {
      role: role.value,
    }
    await api.post('/create-role', payload)
    dialog.value = false
    toast.success('ສຳເລັດ')
    role.value = ''
    await fetchRoles()
  }
  catch (error) {
    console.error(error)
  }
}

async function deleteData() {
  try {
    await api.delete(`/delete-role/${dataUdate.value.id}`)
    toast.success('ລຶບຂໍ້ມູນສຳເລັດ')
    dialogDelete.value = false
    await fetchRoles()
  }
  catch {
    toast.error('ລຶບບໍ່ສຳເລັດ')
  }
}
</script>

<template>
  <div class="space-y-6">
    <h1 class="mt-4 text-2xl font-bold text-slate-800">
      ຈັດການຂໍ້ມູນສິດ
    </h1>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-md">
        <input
          v-model="search"
          type="text"
          placeholder="ຄົ້ນຫາສິດ"
          class="tw-input pr-10"
        >
        <span class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">
          <UiIcon name="mdi-magnify" size="18" />
        </span>
      </div>
      <div class="flex items-center justify-end gap-3">
        <button type="button" class="tw-btn-danger" @click="router.back()">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-outline" @click="dialog = true">
          ເພີ່ມສິດ
        </button>
      </div>
    </div>

    <UiDataTable
      :headers="headers"
      :items="provinceData"
      :items-per-page="10"
      :search="search"
    >
      <template #item.idx="{ index }">
        {{ index + 1 }}
      </template>
      <template #item.createdAt="{ item }">
        {{ formatDate(item.createdAt) }}
      </template>
      <template #item.role_title="{ item }">
        <span v-if="item.role_title == 'super_admin'">super admin</span>
        <span v-if="item.role_title == 'rural_admin'">admin ສູນກາງ</span>
        <span v-if="item.role_title == 'ministry_admin'">admin ທ້ອງຖີ່ນ</span>
      </template>
      <template #item.actions="{ item }">
        <div class="flex items-center gap-1">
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
        ເພີ່ມສິດ
      </div>
      <div class="p-6">
        <label class="tw-label">ປ້ອນສິດ</label>
        <input v-model="role" type="text" placeholder="ປ້ອນສິດ" class="tw-input">
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="dialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="createRole()">
          ບັນທືກ
        </button>
      </div>
    </UiModal>

    <UiModal v-model="dialogUdate" max-width="500px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ອັບເດດສິດ
      </div>
      <div class="p-6">
        <label class="tw-label">ປ້ອນສິດ</label>
        <input v-model="dataUdate.role_title" type="text" placeholder="ປ້ອນສິດ" class="tw-input">
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="dialogUdate = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="updateProvince()">
          ບັນທືກ
        </button>
      </div>
    </UiModal>

    <!-- delete role -->
    <UiModal v-model="dialogDelete" max-width="500px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ລຶບສິດ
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
  </div>
</template>
