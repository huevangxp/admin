<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const router = useRouter()
const userStore = useUserStore()
const { formatDate } = useDateFormat()

const dialog = ref(false)
const deleteDialog = ref(false)
const search = ref('')
const image = ref('')
const userId = ref<string | number>('')
const user = reactive<Record<string, any>>({})

const headers: DataTableHeader[] = [
  {
    title: 'ລ/ດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຮູບ', key: 'profile' },
  { title: 'ຊື່', key: 'name' },
  { title: 'ນາມສະກຸນ', key: 'last_name' },
  { title: 'ເບິ', key: 'phone' },
  { title: 'ອີເມວ', key: 'email' },
  { title: 'ສະຖານະ', key: 'role' },
  { title: 'ວັນທີສ້າງ', key: 'createdAt' },
  { title: 'ຈັດການ', key: 'actions', sortable: false },
]

const items = [
  { id: 1, text: 'super_admin' },
]

const admin = computed(() => userStore.admin)

onMounted(() => {
  userStore.getAdmin()
})

function deleteUserDialog(id: string | number) {
  userId.value = id
  deleteDialog.value = true
}

function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  user.images = file
  image.value = URL.createObjectURL(file)
}

function getImage() {
  document.getElementById('picture')?.click()
}

async function createAdmin() {
  await userStore.createAdmin({ ...user })
  await userStore.getAdmin()
  dialog.value = false
}

async function deleteUser(id: string | number) {
  await userStore.deleteUser(id)
  await userStore.getAdmin()
  deleteDialog.value = false
}
</script>

<template>
  <div class="space-y-6">
    <h1 class="mt-4 text-2xl font-bold text-slate-800">
      ຈັດການຂໍ້ມູນຂອງ admin ໃຫຍ່ສຸດຂອງລະບົບ
    </h1>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-md">
        <input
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
      <div class="flex items-center justify-end gap-3">
        <button type="button" class="tw-btn-danger" @click="router.back()">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-outline" @click="dialog = true">
          ສ້າງສະມາຊິກ
        </button>
      </div>
    </div>

    <UiDataTable
      :headers="headers"
      :items="admin?.rows || []"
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
      <template #item.role="{ item }">
        <span
          v-if="item.role === 'super_admin'"
          class="inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary"
        >
          ຜູ້ບໍລິຫານສູຸງສຸດ
        </span>
      </template>
      <template #item.idx="{ index }">
        {{ index + 1 }}
      </template>
      <template #item.createdAt="{ item }">
        {{ formatDate(item.createdAt) }}
      </template>
      <template #item.actions="{ item }">
        <div class="flex items-center gap-1">
          <button
            type="button"
            class="tw-btn-icon text-red-600 hover:bg-red-50"
            @click.stop="deleteUserDialog(item.id)"
          >
            <UiIcon name="mdi-delete" size="18" />
          </button>
          <button
            type="button"
            class="tw-btn-icon text-primary hover:bg-primary/10"
            @click.stop="router.push(`/dashboard/updateSuperAdmin/${item.id}`)"
          >
            <UiIcon name="mdi-account-edit" size="18" />
          </button>
        </div>
      </template>
    </UiDataTable>

    <UiModal v-model="dialog" max-width="760px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ສ້າງສະມາຊິກ
      </div>
      <form class="overflow-y-auto p-6 space-y-5" @submit.prevent="createAdmin()">
        <div class="flex justify-center">
          <input
            id="picture"
            type="file"
            accept="image/*"
            class="hidden"
            @change="onFileChange"
          >
          <button
            type="button"
            class="group relative flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-primary/40 bg-primary text-white transition hover:opacity-90 cursor-pointer"
            @click="getImage"
          >
            <img
              v-if="image"
              :src="image"
              alt="profile"
              class="h-full w-full object-cover"
            >
            <UiIcon v-else name="mdi-file-image-plus-outline" size="56" color="text-white" />
          </button>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label class="tw-label">ຊື່</label>
            <input v-model="user.name" type="text" placeholder="ຊື່" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ນາມສະກຸນ</label>
            <input v-model="user.lastName" type="text" placeholder="ນາມສະກຸນ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ເບີ</label>
            <input v-model="user.phone" type="text" placeholder="ເບີ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ອີເມວ</label>
            <input v-model="user.email" type="email" placeholder="ອີເມວ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ສະຖານະ</label>
            <input v-model="user.status" type="text" placeholder="ສະຖານະ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ສິດ</label>
            <select v-model="user.role" class="tw-input">
              <option value="" disabled>ເລືອກສິດ</option>
              <option v-for="opt in items" :key="opt.id" :value="opt.text">
                {{ opt.text }}
              </option>
            </select>
          </div>
          <div>
            <label class="tw-label">ຕຳແໜ່ງ</label>
            <input v-model="user.position" type="text" placeholder="ຕຳແໜ່ງ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ລະຫັດຜ່ານ</label>
            <input v-model="user.password" type="password" placeholder="ລະຫັດຜ່ານ" class="tw-input">
          </div>
        </div>

        <div class="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button type="button" class="tw-btn-danger-outline" @click="dialog = false">
            ຍົກເລິກ
          </button>
          <button type="submit" class="tw-btn-primary">
            ບັນທຶກ
          </button>
        </div>
      </form>
    </UiModal>

    <UiModal v-model="deleteDialog" max-width="460px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ລືມຂໍ້ມູນ
      </div>
      <div class="px-6 py-6 text-center text-slate-800">
        ທ່ານຕ້ອງການລືບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="deleteDialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-primary" @click="deleteUser(userId)">
          ລືມຂໍ້ມູນ
        </button>
      </div>
    </UiModal>
  </div>
</template>
