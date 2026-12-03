<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const api = useApi()
const toast = useToast()
const { formatDate } = useDateFormat()

const id = useCookie<string | null>('userId')
const deleteDialog = ref(false)
const dialogUpdate = ref(false)
const loading = ref(false)
const items = ref<any[]>([])
const admin = ref<any[]>([])
const password = ref('')
const search = ref('')
const data = ref<Record<string, any>>({})
const did = ref<string | number>('')

const headers: DataTableHeader[] = [
  { title: 'ລຳດັບ', key: 'idx' },
  { title: 'ຈັດການພະແນກ', key: 'title' },
  { title: 'ແຂວງ', key: 'province_title' },
  { title: 'ຊື່', key: 'user_name' },
  { title: 'ສິດ', key: 'role' },
  { title: 'ສະຖານະ', key: 'status' },
  { title: 'ວັນທີສ້າງ', key: 'created_at' },
]

const adminHeaders: DataTableHeader[] = [
  { title: '', key: 'idx' },
  { title: '', key: 'text' },
  { title: '', key: 'title' },
  { title: '', key: 'username' },
  { title: '', key: 'role' },
  { title: '', key: 'status' },
  { title: '', key: 'created_at' },
  { title: 'ຈັດການ', key: 'actions' },
]

async function getAdmin() {
  try {
    const res = await api.get<any[]>(`/get-admin-second/${id.value}`)
    admin.value = Array.isArray(res) ? res : []
  }
  catch (err) {
    console.error(err)
  }
}

onMounted(async () => {
  loading.value = true
  try {
    const res = await api.get<any>(`/rarul_departmentOne/${id.value}`)
    if (res) {
      items.value.push(res)
    }
    await getAdmin()
  }
  catch (err) {
    console.error(err)
  }
  finally {
    loading.value = false
  }
})

function openDelete(itemId: string | number) {
  deleteDialog.value = true
  did.value = itemId
}

async function deleteData() {
  try {
    await api.delete(`/admin-second-delete/${did.value}`)
    await getAdmin()
    toast.success('ລຶມຂໍ້ມູນສຳເລັດ')
    deleteDialog.value = false
  }
  catch (err) {
    console.error(err)
  }
}

function openUpdate(item: Record<string, any>) {
  dialogUpdate.value = true
  data.value = { ...item }
}

async function updateData() {
  if (!password.value) {
    toast.error('ປ້ອນລະຫັດຜ່ານ')
    return
  }
  const payload = {
    username: data.value.username,
    password: password.value,
  }
  try {
    await api.put(`/admin-second-update/${data.value.id}`, payload)
    await getAdmin()
    toast.success('ສຳເລັດ')
    dialogUpdate.value = false
    password.value = ''
  }
  catch (err) {
    console.error(err)
  }
}
</script>

<template>
  <div class="space-y-6 p-4 sm:p-6">
    <h1 class="text-2xl font-bold text-slate-800">admin ຂອງທ້ອງຖີ່ນ</h1>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-sm">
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

      <div class="flex justify-end">
        <NuxtLink to="/rural/createAdmin" class="tw-btn-outline">
          ເພີ່ມ admin
        </NuxtLink>
      </div>
    </div>

    <UiDataTable
      :headers="headers"
      :items="items"
      :loading="loading"
      :search="search"
    >
      <template #item.idx="{ index }">
        <div>{{ index + 1 }}</div>
      </template>

      <template #item.status="{ item }">
        <div>
          <span v-if="item.status == '0'" class="font-semibold text-primary">ເປິດໃຊ້ງານ</span>
          <span v-else class="font-semibold text-red-600">ປິດໃຊ້ງານ</span>
        </div>
      </template>

      <template #item.created_at="{ item }">
        <div>{{ formatDate(item.created_at) }}</div>
      </template>
    </UiDataTable>

    <div class="space-y-3 pt-2">
      <h2 class="text-xl font-bold text-slate-800">admin ສຳຮອງ</h2>

      <UiDataTable
        :headers="adminHeaders"
        :items="admin"
        :loading="loading"
        :search="search"
      >
        <template #item.idx="{ index }">
          <div>{{ index + 1 }}</div>
        </template>

        <template #item.status="{ item }">
          <div>
            <span v-if="item.status == '0'" class="font-semibold text-primary">ເປິດໃຊ້ງານ</span>
            <span v-else class="font-semibold text-red-600">ປິດໃຊ້ງານ</span>
          </div>
        </template>

        <template #item.created_at="{ item }">
          <div>{{ formatDate(item.created_at) }}</div>
        </template>

        <template #item.actions="{ item }">
          <div class="flex items-center gap-1">
            <button
              type="button"
              class="tw-btn-icon text-red-600 hover:bg-red-50"
              @click.stop="openDelete(item.id)"
            >
              <UiIcon name="mdi-delete" size="18" />
            </button>
            <button
              type="button"
              class="tw-btn-icon text-primary hover:bg-primary/10"
              @click.stop="openUpdate(item)"
            >
              <UiIcon name="mdi-pencil" size="18" />
            </button>
          </div>
        </template>
      </UiDataTable>
    </div>

    <!-- delete data sector -->
    <UiModal v-model="deleteDialog" max-width="500px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ລຶບຂະແໜງ
      </div>
      <div class="px-5 py-6 text-center text-slate-800">
        ທ່ານຕ້ອງການລືບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="deleteDialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteData">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>

    <UiModal v-model="dialogUpdate" max-width="500px">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ອັບເດດ
      </div>
      <div class="space-y-4 p-5">
        <div>
          <label class="tw-label">ຊື່</label>
          <input v-model="data.username" type="text" class="tw-input" placeholder="ຊື່">
        </div>
        <div>
          <label class="tw-label">ລະຫັດຜ່ານໃໜ່</label>
          <input v-model="password" type="password" class="tw-input" placeholder="ລະຫັດຜ່ານໃໜ່">
        </div>
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger-outline" @click="dialogUpdate = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="updateData">
          ບັນທຶກ
        </button>
      </div>
    </UiModal>
  </div>
</template>
