<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const router = useRouter()
const userStore = useUserStore()
const { formatDate } = useDateFormat()

const deleteDialog = ref(false)
const search = ref('')
const userId = ref<string | number>('')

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

const admin = computed(() => userStore.admin)

onMounted(() => {
  userStore.getAdmin()
})

function deleteUserDialog(id: string | number) {
  userId.value = id
  deleteDialog.value = true
}

async function deleteUser(id: string | number) {
  await userStore.deleteUser(id)
  await userStore.getAdmin()
  deleteDialog.value = false
}
</script>

<template>
  <div class="space-y-6">
    <UiPageHeader
      title="ຈັດການຂໍ້ມູນຂອງ admin ໃຫຍ່ສຸດຂອງລະບົບ"
      icon="mdi-shield-crown-outline"
      :breadcrumbs="[{ label: 'ສິດທິການໃຊ້ລະບົບ' }, { label: 'Super Admin' }]"
    >
      <template #actions>
        <button type="button" class="tw-btn-danger" @click="router.back()">
          ຍົກເລິກ
        </button>
        <NuxtLink to="/dashboard/createSuperAdmin" class="tw-btn-primary">
          <UiIcon name="mdi-account-plus-outline" size="18" />
          <span>ສ້າງສະມາຊິກ</span>
        </NuxtLink>
      </template>
    </UiPageHeader>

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

    <UiModal v-model="deleteDialog" max-width="460px" :persistent="true">
      <div class="bg-red-600 px-5 py-3.5 text-base font-semibold text-white">
        ລຶບຂໍ້ມູນ
      </div>
      <div class="px-6 py-6 text-center text-slate-800">
        ທ່ານຕ້ອງການລືບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="deleteDialog = false">
          ຍົກເລິກ
        </button>
        <button type="button" class="tw-btn-danger" @click="deleteUser(userId)">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>
  </div>
</template>
