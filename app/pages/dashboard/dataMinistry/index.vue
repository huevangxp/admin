<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const router = useRouter()
const ministryStore = useMinistryStore()
const toast = useToast()
const { formatDate } = useDateFormat()

const search = ref('')
const deleteDialog = ref(false)
const selectedItem = ref<Record<string, any>>({})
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
  { title: 'ຊື່ກະຊວງ', key: 'ministry_title' },
  { title: 'ວັນທີສ້າງ', key: 'createdAt' },
  { title: 'ຈັດການສະມາຊິກ', key: 'employee', align: 'center', sortable: false },
  { title: 'ຈັດການ', key: 'actions', align: 'center', sortable: false },
]

function openEmployees(item: Record<string, any>, mode: 'list' | 'create' = 'list') {
  if (mode === 'create') {
    router.push({
      path: '/employee/create',
      query: { entityId: String(item.id), level: '0', tableName: 'ກະຊວງ', title: item.ministry_title || '' },
    })
    return
  }
  empEntityId.value = item.id
  empEntityTitle.value = item.ministry_title || ''
  empModal.value = true
}

const ministry = computed(() => ministryStore.ministry)

onMounted(() => {
  ministryStore.getMinistry()
})

function openDelete(item: Record<string, any>) {
  selectedItem.value = item
  deleteDialog.value = true
}

async function deleteData() {
  await ministryStore.deleteMinistry(selectedItem.value.id)
  deleteDialog.value = false
  toast.success('ສຳເລັດ')
  await ministryStore.getMinistry()
}
</script>

<template>
  <div class="space-y-6">
    <UiPageHeader
      title="ຈັດການຂໍ້ມູນຂອງກະຊວງ"
      icon="mdi-bank-outline"
      :breadcrumbs="[{ label: 'ຈັດການຂໍ້ມູນພື້ນຖານ' }, { label: 'ຂໍ້ມູນກະຊວງ' }]"
    >
      <template #actions>
        <button type="button" class="tw-btn-danger" @click="router.back()">
          ຍົກເລິກ
        </button>
        <NuxtLink to="/dashboard/adminMinistry/create" class="tw-btn-outline">
          ສ້າງກະຊວງ
        </NuxtLink>
      </template>
    </UiPageHeader>

    <div class="relative w-full sm:max-w-md">
      <input
        v-model="search"
        type="text"
        placeholder="ຄົ້ນຫາກະຊວງ"
        class="tw-input pr-10"
      >
      <span class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">
        <UiIcon name="mdi-magnify" size="18" />
      </span>
    </div>

    <UiDataTable
      :headers="headers"
      :items="ministry?.rows || []"
      :search="search"
      :items-per-page="5"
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
            @click.stop="router.push(`/dashboard/adminMinistry/update/${item.id}`)"
          >
            <UiIcon name="mdi-account-edit" size="18" />
          </button>
        </div>
      </template>
    </UiDataTable>

    <!-- delete data admin ministry -->
    <UiModal v-model="deleteDialog" max-width="500px" :persistent="true">
      <div class="bg-primary px-5 py-3.5 text-base font-semibold text-white">
        ລຶບຂະແໜງ
      </div>
      <div class="px-6 py-6 text-center text-slate-800">
        ທ່ານຕ້ອງການລືບບັນຊີນີ້ບໍ?
      </div>
      <div class="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
        <button type="button" class="tw-btn-danger-outline" @click="deleteDialog = false">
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
      table-name="ກະຊວງ"
      :can-manage="true"
    />
  </div>
</template>
