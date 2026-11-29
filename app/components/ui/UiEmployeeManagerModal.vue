<script setup lang="ts">
const props = withDefaults(defineProps<{
  modelValue: boolean
  entityId: string | number
  entityTitle?: string
  level: string
  tableName: string
  canManage?: boolean
}>(), {
  entityTitle: '',
  canManage: true,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'changed'): void
}>()

const router = useRouter()
const api = useApi()
const toast = useToast()

const loading = ref(false)
const search = ref('')
const employees = ref<any[]>([])
const deleteTarget = ref<any | null>(null)

const filteredEmployees = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return employees.value
  return employees.value.filter(emp =>
    `${emp.name || ''} ${emp.last_name || ''} ${emp.position || ''} ${emp.phone || ''}`
      .toLowerCase()
      .includes(q),
  )
})

async function fetchEmployees() {
  if (!props.entityId) return
  loading.value = true
  try {
    const res = await api.get<any>(
      `/employee?id=${encodeURIComponent(String(props.entityId))}&level=${encodeURIComponent(props.level)}&table_name=${encodeURIComponent(props.tableName)}`,
    )
    employees.value = Array.isArray(res) ? res : (Array.isArray(res?.rows) ? res.rows : [])
  }
  catch (err) {
    console.error(err)
    employees.value = []
  }
  finally {
    loading.value = false
  }
}

watch(
  () => [props.modelValue, props.entityId] as const,
  ([open, id]) => {
    if (open && id) {
      search.value = ''
      deleteTarget.value = null
      fetchEmployees()
    }
  },
  { immediate: true },
)

function goCreatePage() {
  emit('update:modelValue', false)
  router.push({
    path: '/employee/create',
    query: {
      entityId: String(props.entityId),
      level: props.level,
      tableName: props.tableName,
      title: props.entityTitle || '',
    },
  })
}

function goEditPage(emp: any) {
  emit('update:modelValue', false)
  router.push({
    path: `/employee/update/${emp.id}`,
    query: {
      tableName: props.tableName,
      title: props.entityTitle || '',
    },
  })
}

async function confirmDelete() {
  if (!deleteTarget.value?.id) return
  try {
    await api.delete(`/delete-employee/${deleteTarget.value.id}`)
    toast.success('ລຶບຂໍ້ມູນສະມາຊິກສຳເລັດ')
    deleteTarget.value = null
    await fetchEmployees()
    emit('changed')
  }
  catch (err) {
    console.error(err)
    toast.error('ລຶບຂໍ້ມູນບໍ່ສຳເລັດ')
  }
}

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <UiModal
    :model-value="modelValue"
    max-width="920px"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <!-- Header -->
    <div class="flex items-center justify-between gap-3 bg-gradient-to-r from-[#0F766E] to-[#0D9488] px-6 py-4 text-white">
      <div class="flex min-w-0 items-center gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
          <UiIcon name="mdi-account-group-outline" size="22" color="text-white" />
        </div>
        <div class="min-w-0">
          <h2 class="truncate text-base font-bold">
            ສະມາຊິກຂອງ {{ entityTitle || tableName }}
          </h2>
          <p class="text-xs text-teal-100">
            {{ tableName }} • ທັງໝົດ {{ employees.length }} ຄົນ
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button
          v-if="canManage"
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-teal-700 shadow-xs transition hover:bg-teal-50 cursor-pointer"
          @click="goCreatePage"
        >
          <UiIcon name="mdi-account-plus-outline" size="16" />
          <span>ເພີ່ມສະມາຊິກ</span>
        </button>

        <button
          type="button"
          class="rounded-xl p-2 text-white/80 transition hover:bg-white/15 hover:text-white cursor-pointer"
          @click="close"
        >
          <UiIcon name="mdi-close" size="20" />
        </button>
      </div>
    </div>

    <!-- Body (List View Only — Create/Edit open dedicated full pages) -->
    <div class="max-h-[75vh] overflow-y-auto p-6">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div class="relative w-full sm:max-w-xs">
          <UiIcon name="mdi-magnify" size="18" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
          <input
            v-model="search"
            type="text"
            placeholder="ຄົ້ນຫາຊື່, ຕຳແໜ່ງ, ເບີໂທ..."
            class="tw-input pl-9"
          >
        </div>
        <span class="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
          ສະແດງ {{ filteredEmployees.length }} / {{ employees.length }} ຄົນ
        </span>
      </div>

      <UiSkeleton v-if="loading" :rows="4" />

      <UiEmptyState
        v-else-if="filteredEmployees.length === 0"
        icon="mdi-account-off-outline"
        title="ຍັງບໍ່ມີຂໍ້ມູນສະມາຊິກ"
        description="ກົດປຸ່ມ ເພີ່ມສະມາຊິກ ເພື່ອບັນທຶກພະນັກງານເຂົ້າໃນໜ່ວຍງານນີ້"
      >
        <template v-if="canManage" #action>
          <button type="button" class="tw-btn-primary" @click="goCreatePage">
            <UiIcon name="mdi-account-plus-outline" size="18" />
            <span>ເພີ່ມສະມາຊິກໃໝ່</span>
          </button>
        </template>
      </UiEmptyState>

      <div v-else class="space-y-4">
        <div
          v-for="emp in filteredEmployees"
          :key="emp.id"
          class="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 transition hover:bg-white hover:shadow-xs sm:flex-row"
        >
          <div class="h-32 w-28 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <img
              :src="emp.profile || '/logo.png'"
              alt="profile"
              class="h-full w-full object-cover"
            >
          </div>

          <div class="min-w-0 flex-1 space-y-2">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 class="text-base font-bold text-slate-900">
                  ທ່ານ {{ emp.name }} {{ emp.last_name }}
                </h3>
                <span
                  class="mt-1 inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-semibold"
                  :class="emp.position === 'ຫົວໜ້າ'
                    ? 'bg-teal-50 text-teal-700 ring-1 ring-teal-600/20'
                    : emp.position === 'ຄະນະ'
                      ? 'bg-sky-50 text-sky-700 ring-1 ring-sky-600/20'
                      : 'bg-slate-100 text-slate-700'"
                >
                  {{ emp.position || 'ພະນັກງານ' }}
                </span>
              </div>

              <div v-if="canManage" class="flex items-center gap-1">
                <UiTooltip text="ແກ້ໄຂ" position="top">
                  <button
                    type="button"
                    class="tw-btn-icon text-teal-600 hover:bg-teal-50"
                    @click="goEditPage(emp)"
                  >
                    <UiIcon name="mdi-pencil" size="18" />
                  </button>
                </UiTooltip>
                <UiTooltip text="ລຶບ" position="top">
                  <button
                    type="button"
                    class="tw-btn-icon text-red-600 hover:bg-red-50"
                    @click="deleteTarget = emp"
                  >
                    <UiIcon name="mdi-delete" size="18" />
                  </button>
                </UiTooltip>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-1.5 text-xs text-slate-600 sm:grid-cols-2">
              <p class="flex items-center gap-1.5">
                <UiIcon name="mdi-phone-outline" size="15" class="text-slate-400" />
                <span>{{ emp.phone || '—' }}</span>
              </p>
              <p class="flex items-center gap-1.5">
                <UiIcon name="mdi-map-marker-outline" size="15" class="text-slate-400" />
                <span class="truncate">{{ emp.address || '—' }}</span>
              </p>
            </div>
            <p v-if="emp.details" class="text-xs leading-relaxed text-slate-500">
              {{ emp.details }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Inline Delete Confirmation Overlay -->
    <UiModal :model-value="!!deleteTarget" max-width="400px" :persistent="true" @update:model-value="deleteTarget = null">
      <div class="bg-red-600 px-5 py-3.5 text-base font-semibold text-white">
        ຢືນຢັນການລຶບສະມາຊິກ
      </div>
      <div class="px-6 py-6 text-center text-sm text-slate-700">
        ທ່ານຕ້ອງການລຶບ <strong>{{ deleteTarget?.name }} {{ deleteTarget?.last_name }}</strong> ອອກຈາກລາຍຊື່ບໍ່?
      </div>
      <div class="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3">
        <button type="button" class="tw-btn-ghost border border-slate-200" @click="deleteTarget = null">
          ຍົກເລີກ
        </button>
        <button type="button" class="tw-btn-danger" @click="confirmDelete">
          ລຶບຂໍ້ມູນ
        </button>
      </div>
    </UiModal>
  </UiModal>
</template>
