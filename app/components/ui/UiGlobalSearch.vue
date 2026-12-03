<script setup lang="ts">
export interface QuickSearchPageItem {
  title: string
  to: string
  icon: string
  section?: string
}

interface SearchResultItem {
  id: string
  group: 'pages' | 'ministries' | 'provinces' | 'employees'
  groupLabel: string
  title: string
  subtitle: string
  icon: string
  to: string
}

const props = defineProps<{
  modelValue: boolean
  pages: QuickSearchPageItem[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const api = useApi()
const router = useRouter()
const role = useCookie<string | null>('role')

const query = ref('')
const activeIndex = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)
const loadingData = ref(false)
const loadedOnce = ref(false)

const ministries = ref<any[]>([])
const provinces = ref<any[]>([])
const employees = ref<any[]>([])

function normalizeList(res: any): any[] {
  if (Array.isArray(res)) return res
  if (Array.isArray(res?.rows)) return res.rows
  return []
}

async function ensureDataLoaded() {
  if (loadedOnce.value || loadingData.value) return
  loadingData.value = true
  try {
    const [minRes, provRes, empRes] = await Promise.allSettled([
      api.get<any>('/ministryData'),
      api.get<any>('/province'),
      api.get<any>('/employee-report'),
    ])
    ministries.value = minRes.status === 'fulfilled' ? normalizeList(minRes.value) : []
    provinces.value = provRes.status === 'fulfilled' ? normalizeList(provRes.value) : []
    employees.value = empRes.status === 'fulfilled' ? normalizeList(empRes.value) : []
    loadedOnce.value = true
  }
  finally {
    loadingData.value = false
  }
}

function closeModal() {
  emit('update:modelValue', false)
}

const results = computed<SearchResultItem[]>(() => {
  const q = query.value.trim().toLowerCase()
  const list: SearchResultItem[] = []

  const pageMatches = props.pages
    .filter(p => !q || p.title.toLowerCase().includes(q) || (p.section || '').toLowerCase().includes(q))
    .slice(0, q ? 6 : 5)

  for (const p of pageMatches) {
    list.push({
      id: `page-${p.to}`,
      group: 'pages',
      groupLabel: 'ໜ້າເມນູ',
      title: p.title,
      subtitle: p.section || p.to,
      icon: p.icon || 'mdi-file-document-outline',
      to: p.to,
    })
  }

  if (q && (role.value === 'super_admin' || role.value === 'ministry_admin')) {
    const minMatches = ministries.value
      .filter(m => String(m.ministry_title || '').toLowerCase().includes(q))
      .slice(0, 5)
    for (const m of minMatches) {
      list.push({
        id: `min-${m.id}`,
        group: 'ministries',
        groupLabel: 'ກະຊວງ / ອົງການ',
        title: m.ministry_title || '—',
        subtitle: m.role === 'equivalent_admin' ? 'ອົງການທຽບເທົ່າກະຊວງ' : 'ກະຊວງ',
        icon: 'mdi-bank-outline',
        to: `/ministry/department/${m.id}`,
      })
    }
  }

  if (q && (role.value === 'super_admin' || role.value === 'rural_admin')) {
    const provMatches = provinces.value
      .filter(p => String(p.province_title || '').toLowerCase().includes(q))
      .slice(0, 5)
    for (const p of provMatches) {
      list.push({
        id: `prov-${p.id}`,
        group: 'provinces',
        groupLabel: 'ແຂວງ',
        title: p.province_title || '—',
        subtitle: 'ກົມຈັດຕັ້ງຂັ້ນທ້ອງຖີ່ນ',
        icon: 'mdi-map-marker-radius-outline',
        to: `/rural/department/${p.id}`,
      })
    }
  }

  if (q) {
    const empMatches = employees.value
      .filter((e) => {
        const full = `${e.name || ''} ${e.last_name || ''} ${e.phone || ''} ${e.position || ''}`.toLowerCase()
        return full.includes(q)
      })
      .slice(0, 6)

    for (const e of empMatches) {
      const fullName = `${e.name || ''} ${e.last_name || ''}`.trim()
      const isCentralEmp = e.table_name === 'ກະຊວງ' || e.table_name === 'ກົມ' || e.table_name === 'ພະແນກ' || String(e.level) === '0'
      const targetScope = isCentralEmp ? 'central' : 'rural'
      list.push({
        id: `emp-${e.id}`,
        group: 'employees',
        groupLabel: 'ພະນັກງານ',
        title: fullName || '—',
        subtitle: [e.position, e.table_name].filter(Boolean).join(' • ') || 'ພະນັກງານ',
        icon: 'mdi-account-outline',
        to: `/employee/${targetScope}?search=${encodeURIComponent(fullName)}`,
      })
    }
  }

  return list
})

watch(() => props.modelValue, async (open) => {
  if (open) {
    query.value = ''
    activeIndex.value = 0
    await nextTick()
    inputRef.value?.focus()
    ensureDataLoaded()
  }
})

watch(results, (list) => {
  if (activeIndex.value >= list.length) {
    activeIndex.value = Math.max(0, list.length - 1)
  }
})

function selectItem(item?: SearchResultItem) {
  if (!item) return
  closeModal()
  router.push(item.to)
}

function onKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    emit('update:modelValue', !props.modelValue)
    return
  }

  if (!props.modelValue) return

  if (e.key === 'Escape') {
    e.preventDefault()
    closeModal()
  }
  else if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (results.value.length > 0) {
      activeIndex.value = (activeIndex.value + 1) % results.value.length
    }
  }
  else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (results.value.length > 0) {
      activeIndex.value = (activeIndex.value - 1 + results.value.length) % results.value.length
    }
  }
  else if (e.key === 'Enter') {
    const item = results.value[activeIndex.value]
    if (item) {
      e.preventDefault()
      selectItem(item)
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/55 px-4 pt-20 backdrop-blur-xs"
        @click.self="closeModal"
      >
        <div class="w-full max-w-2xl overflow-hidden border border-slate-200 bg-white shadow-2xl">
          <!-- Search Input Bar -->
          <div class="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
            <UiIcon name="mdi-magnify" size="20" class="shrink-0 text-primary" />
            <input
              ref="inputRef"
              v-model="query"
              type="text"
              placeholder="ຄົ້ນຫາເມນູ, ກະຊວງ, ແຂວງ, ຫຼື ຊື່ພະນັກງານ..."
              class="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            >
            <button
              type="button"
              class="border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-500 hover:bg-slate-100 cursor-pointer"
              @click="closeModal"
            >
              ESC
            </button>
          </div>

          <!-- Results List -->
          <div class="max-h-96 overflow-y-auto divide-y divide-slate-100">
            <div v-if="loadingData && query.trim()" class="px-4 py-6 text-center text-xs text-slate-500">
              ກຳລັງໂຫຼດຂໍ້ມູນ...
            </div>

            <div v-else-if="results.length === 0" class="px-4 py-10 text-center text-sm text-slate-400">
              ບໍ່ພົບຂໍ້ມູນທີ່ກົງກັບ "{{ query }}"
            </div>

            <button
              v-for="(item, idx) in results"
              :key="item.id"
              type="button"
              class="flex w-full items-center gap-3 px-4 py-3 text-left transition cursor-pointer"
              :class="idx === activeIndex ? 'bg-primary/10 text-primary-dark' : 'hover:bg-slate-50 text-slate-700'"
              @mouseenter="activeIndex = idx"
              @click="selectItem(item)"
            >
              <div
                class="flex h-9 w-9 shrink-0 items-center justify-center"
                :class="idx === activeIndex ? 'bg-primary text-white' : 'bg-slate-100 text-slate-500'"
              >
                <UiIcon :name="item.icon" size="18" />
              </div>

              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-semibold">
                  {{ item.title }}
                </p>
                <p class="truncate text-xs text-slate-400">
                  {{ item.subtitle }}
                </p>
              </div>

              <span class="shrink-0 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                {{ item.groupLabel }}
              </span>
            </button>
          </div>

          <!-- Footer Hint -->
          <div class="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-400">
            <span>ໃຊ້ ↑↓ ເພື່ອເລືອກ • Enter ເພື່ອເປີດ</span>
            <span>Ctrl + K</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
