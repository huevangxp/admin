<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const api = useApi()
const route = useRoute()
const router = useRouter()
const toast = useToast()
const { selectedProvince, selectProvinceById, selectDepartment } = useRuralNav()

const title = useCookie<string | null>('title')
const expanded = ref<any[]>([])
const dialog = ref(false)
const titleName = ref('')
const search = ref('')
const loading = ref(false)
const provinceDepartment = ref<{ rows?: any[] }>({})

const dessertHeaders: DataTableHeader[] = [
  {
    title: 'ລຳດັບ',
    align: 'start',
    sortable: false,
    key: 'idx',
  },
  { title: 'ຊື່ພະແນກ', key: 'title' },
  { title: 'ຈັດການຂໍ້ມູນຍ່ອຍ', key: 'actions', align: 'center' },
]

const id = computed(() => String(route.params.id || ''))
const activeProvincePid = computed(() => selectedProvince.value?.pid ?? selectedProvince.value?.id ?? id.value)
const activeProvinceName = computed(() => selectedProvince.value?.province_title || title.value || '')

async function fetchDepartment() {
  if (!id.value) return
  loading.value = true
  try {
    const res = await api.get<{ rows?: any[] }>(`/rarul_department/${id.value}`)
    provinceDepartment.value = res ?? {}
  }
  catch (error) {
    console.error(error)
  }
  finally {
    loading.value = false
  }
}

watch(
  id,
  async (newId) => {
    if (!newId) return
    await selectProvinceById(newId)
    await fetchDepartment()
  },
  { immediate: true },
)

function moveToDepartmentType(_event: Event, { item }: { item: any }) {
  selectDepartment({ id: item.id, pid: item.pid ?? activeProvincePid.value, title: item.title })
  router.push(`/rural/department/departmentType/data?id=${item.id}&pid=${item.pid ?? activeProvincePid.value}`)
}

function goSector(item: any) {
  selectDepartment({ id: item.id, pid: item.pid ?? activeProvincePid.value, title: item.title })
  router.push(`/rural/sector/${item.id}`)
}

function goCityOffice(item: any) {
  selectDepartment({ id: item.id, pid: item.pid ?? activeProvincePid.value, title: item.title })
  router.push(`/rural/cityOffice/data?id=${item.id}&pid=${item.pid ?? activeProvincePid.value}`)
}

async function createRuralDepartment() {
  if (!titleName.value.trim()) {
    toast.error('ກະລຸນາປ້ອນຊື່ພະແນກ')
    return
  }
  const payload = {
    title: titleName.value.trim(),
    province_id: id.value,
  }
  try {
    await api.post('/rarul_department', payload)
    toast.success('ສ້າງພະແນກສຳເລັດ')
    titleName.value = ''
    dialog.value = false
    await fetchDepartment()
  }
  catch (error) {
    console.error(error)
  }
}
</script>

<template>
  <div class="space-y-5">
    <UiRuralFlowBar active="department" />

    <UiPageHeader
      :title="`ຈັດການຂໍ້ມູນພະແນກ ${activeProvinceName}`"
      subtitle="Provincial Departments — ພະແນກຂັ້ນແຂວງ"
      icon="mdi-domain"
    >
      <template #actions>
        <NuxtLink
          :to="`/rural/city/data?id=${id}&pid=${activeProvincePid}`"
          class="tw-btn-outline"
        >
          <UiIcon name="mdi-city-variant-outline" size="18" />
          <span>ຈັດການເມືອງ</span>
        </NuxtLink>
        <button type="button" class="tw-btn-primary" @click="dialog = true">
          <UiIcon name="mdi-plus" size="18" />
          <span>ສ້າງພະແນກ</span>
        </button>
      </template>
    </UiPageHeader>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-sm">
        <UiIcon name="mdi-magnify" size="18" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
        <input
          v-model="search"
          type="text"
          placeholder="ຄົ້ນຫາພະແນກ..."
          class="tw-input pl-9"
        >
      </div>
    </div>

    <UiDataTable
      v-model:expanded="expanded"
      :headers="dessertHeaders"
      :items="provinceDepartment?.rows ?? []"
      :loading="loading"
      item-key="id"
      :search="search"
      @click:row="moveToDepartmentType"
    >
      <template #item.idx="{ index }">
        <div>{{ index + 1 }}</div>
      </template>
      <template #item.actions="{ item }">
        <div class="flex items-center justify-center gap-2" @click.stop>
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-600 hover:text-white cursor-pointer"
            @click="goSector(item)"
          >
            <UiIcon name="mdi-file-tree-outline" size="15" />
            <span>ຂະແໜງ</span>
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-600 hover:text-white cursor-pointer"
            @click="goCityOffice(item)"
          >
            <UiIcon name="mdi-office-building-marker-outline" size="15" />
            <span>ຫ້ອງການເມືອງ</span>
          </button>
        </div>
      </template>
    </UiDataTable>

    <UiModal v-model="dialog" max-width="480px">
      <div class="bg-gradient-to-r from-[#0F766E] to-[#0D9488] px-5 py-4 text-base font-semibold text-white">
        ສ້າງພະແນກແຂວງ
      </div>
      <form @submit.prevent="createRuralDepartment">
        <div class="p-5">
          <label class="tw-label">ຊື່ພະແນກ</label>
          <input
            v-model="titleName"
            type="text"
            class="tw-input"
            placeholder="ປ້ອນຊື່ພະແນກ"
            required
          >
        </div>
        <div class="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3.5">
          <button type="button" class="tw-btn-ghost border border-slate-200" @click="dialog = false">
            ຍົກເລີກ
          </button>
          <button type="submit" class="tw-btn-primary">
            ບັນທຶກ
          </button>
        </div>
      </form>
    </UiModal>
  </div>
</template>
