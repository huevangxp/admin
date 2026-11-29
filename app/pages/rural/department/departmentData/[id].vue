<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const route = useRoute()
const router = useRouter()

const expanded = ref<any[]>([])
const dialog = ref(false)
const search = ref('')
const role = useCookie<string | null>('role')

const dessertHeaders: DataTableHeader[] = [
  {
    title: 'ລະຫັດ',
    align: 'start',
    sortable: false,
    key: 'id',
  },
  { title: 'ຊື່ພະແນກ', key: 'name' },
  { title: 'ຈັດການ', key: 'actions' },
]

const desserts = ref([
  {
    id: 159,
    name: 'ພະແນກການຕ່າງປະເທດ',
  },
  {
    id: 237,
    name: 'ພະແນກຍຸຕິທໍາ',
  },
  {
    id: 262,
    name: 'ພະແນກພາຍໃນ',
  },
  {
    name: 'ພະແນກສຶກສາທິການ ແລະ ກິລາ',
    id: 305,
  },
])

const department = ref([
  {
    id: 159,
    name: 'ຂະແໜງ 1',
  },
  {
    id: 237,
    name: 'ຂະແໜງ 2',
  },
  {
    id: 262,
    name: 'ຂະແໜງ 3',
  },
  {
    name: 'ຂະແໜງ 4',
    id: 305,
  },
])

const id = computed(() => route.params.id)

function moveTodepartmentType(_event: Event, { item }: { item: any }) {
  router.push(`/rural/department/departmentType/${item.id}`)
}
</script>

<template>
  <div class="space-y-6 p-4 sm:p-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-sm">
        <input
          id="id"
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

      <div class="flex justify-end">
        <NuxtLink to="/rural/detail/create" class="tw-btn-primary">
          create ຂະແໜງ
        </NuxtLink>
      </div>
    </div>

    <div class="text-sm text-slate-600">{{ id }}</div>

    <UiDataTable
      v-model:expanded="expanded"
      :headers="dessertHeaders"
      :items="desserts"
      :search="search"
      item-key="name"
      @click:row="moveTodepartmentType"
    >
      <template #item.actions>
        <div class="flex items-center">
          <button
            type="button"
            class="tw-btn-icon text-primary hover:bg-primary/10"
            @click.stop
          >
            <UiIcon name="mdi-pencil" size="18" />
          </button>
        </div>
      </template>
    </UiDataTable>

    <UiModal v-model="dialog" max-width="500px">
      <div class="bg-red-600 px-5 py-3.5 text-base font-semibold text-white">
        Do you want to delete this admin?
      </div>
      <div class="p-5 text-sm text-slate-700">
        Lorem ipsum dolor sit, amet consectetur adipisicing elit. Facilis
        consequuntur alias dignissimos totam temporibus repellendus recusandae
        est possimus nisi sit.
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
        <button type="button" class="tw-btn-danger" @click="dialog = false">
          Cancel
        </button>
        <button type="button" class="tw-btn-primary">
          Delete
        </button>
      </div>
    </UiModal>
  </div>
</template>
