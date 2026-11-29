<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const route = useRoute()
const router = useRouter()
const departmentStore = useDepartmentStore()

const expanded = ref<any[]>([])
const dialog = ref(false)
const dialogDO = ref(false)
const depId = ref<string | number>('')
const search = ref('')
const department_title = ref('')
const department_organization_title = ref('')

const dessertHeaders: DataTableHeader[] = [
  {
    title: 'ລ/ດ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຊື່ກົມ', key: 'department_organization_title' },
  { title: 'ຈັດການ', key: 'actions' },
]

const id = computed(() => route.params.id as string)
const departmentDO = computed(() => departmentStore.departmentDO)

function moveTocreate(_event: Event, { item }: { item: Record<string, any> }) {
  router.push(`/ministry/department/${item.id}`)
}

function openCreate() {
  dialogDO.value = true
}

function createPhane(itemId: string | number) {
  depId.value = itemId
  dialog.value = true
}

async function createDepartment() {
  const payload = {
    department_organization_id: depId.value,
    department_title: department_title.value,
  }
  await departmentStore.createDepartment({ ...payload })
  await departmentStore.getDepartment(id.value)
  dialog.value = false
}

async function createDO() {
  const payload = {
    department_organization_title: department_organization_title.value,
    ministry_id: id.value,
  }
  await departmentStore.createDepartmentDO({ ...payload })
  await departmentStore.getDepartmentDO(id.value)
  dialogDO.value = false
}

onMounted(() => {
  departmentStore.getDepartmentDO(id.value)
  departmentStore.getDepartment(id.value)
})

defineExpose({
  openCreate,
})
</script>

<template>
  <div class="w-full space-y-6 p-4 md:p-6">
    <h1 class="text-2xl font-bold text-slate-800">ຈັດການຂໍ້ມູນກົມຂອງກະຊວງ</h1>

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

    <UiDataTable
      v-model:expanded="expanded"
      :headers="dessertHeaders"
      :items="departmentDO?.rows ?? []"
      item-key="id"
      :search="search"
      @click:row="moveTocreate"
    >
      <template #item.idx="{ index }">
        <span>{{ index + 1 }}</span>
      </template>

      <template #item.actions="{ item }">
        <div class="flex items-center gap-1">
          <UiTooltip text="ລືບຂໍ້ມູນ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-red-600 hover:bg-red-50"
              @click.stop="createPhane(item.id)"
            >
              <UiIcon name="mdi-delete" size="18" />
            </button>
          </UiTooltip>

          <UiTooltip text="ແກ້ໄຂຂໍ້ມູນ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-emerald-600 hover:bg-emerald-50"
              @click.stop="createPhane(item.id)"
            >
              <UiIcon name="mdi-pencil" size="18" />
            </button>
          </UiTooltip>

          <UiTooltip text="ສ້າງກົມພະແນກ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-primary hover:bg-primary/10"
              @click.stop="createPhane(item.id)"
            >
              <UiIcon name="mdi-book-plus" size="18" />
            </button>
          </UiTooltip>
        </div>
      </template>
    </UiDataTable>

    <!-- Create Department Modal -->
    <UiModal v-model="dialog" max-width="500px">
      <form @submit.prevent="createDepartment">
        <div class="border-b border-slate-200 px-6 py-4 text-lg font-semibold text-red-600">
          ສ້າງພະແນກ
        </div>
        <div class="p-6">
          <label class="tw-label">ຊື່ພະແນກ</label>
          <input
            v-model="department_title"
            type="text"
            class="tw-input"
            placeholder="ຊື່ພະແນກ"
          >
        </div>
        <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button type="button" class="tw-btn-danger-outline" @click="dialog = false">
            ຍົກເລິກ
          </button>
          <button type="submit" class="tw-btn-primary">
            ສ້າງພະແນກ
          </button>
        </div>
      </form>
    </UiModal>

    <!-- Create DO Modal -->
    <UiModal v-model="dialogDO" max-width="500px">
      <form @submit.prevent="createDO">
        <div class="bg-primary px-6 py-4 text-lg font-semibold text-white">
          ສ້າງກົມຈັດຕັ້ງ
        </div>
        <div class="p-6">
          <label class="tw-label">ຊື່ກົມຈັດຕັ້ງ</label>
          <input
            v-model="department_organization_title"
            type="text"
            class="tw-input"
            placeholder="ຊື່ກົມຈັດຕັ້ງ"
          >
        </div>
        <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button type="button" class="tw-btn-danger-outline" @click="dialogDO = false">
            ຍົກເລິກ
          </button>
          <button type="submit" class="tw-btn-primary">
            ສ້າງກົມຈັດຕັ້ງ
          </button>
        </div>
      </form>
    </UiModal>
  </div>
</template>
