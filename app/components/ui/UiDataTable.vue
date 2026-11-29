<script setup lang="ts">
import type { DataTableHeader } from '~/types'

const props = withDefaults(defineProps<{
  headers: DataTableHeader[]
  items?: any[]
  search?: string
  itemsPerPage?: number
  loading?: boolean
  showExpand?: boolean
  expanded?: any[]
  itemKey?: string
  hideDefaultFooter?: boolean
  noDataText?: string
  plainHeader?: boolean
}>(), {
  items: () => [],
  search: '',
  itemsPerPage: 10,
  loading: false,
  showExpand: false,
  expanded: () => [],
  itemKey: 'id',
  hideDefaultFooter: false,
  noDataText: 'ບໍ່ມີຂໍ້ມູນ',
  plainHeader: false,
})

const emit = defineEmits<{
  (e: 'click:row', event: MouseEvent, payload: { item: any; index: number }): void
  (e: 'update:expanded', value: any[]): void
}>()

const page = ref(1)
const perPage = ref(props.itemsPerPage)
const sortKey = ref<string | null>(null)
const sortDesc = ref(false)
const internalExpanded = ref<any[]>([...props.expanded])

watch(() => props.itemsPerPage, (val) => {
  perPage.value = val
})

watch(() => props.expanded, (val) => {
  internalExpanded.value = [...(val || [])]
})

watch(() => props.search, () => {
  page.value = 1
})

function getItemValue(item: any, key: string): unknown {
  if (!item || !key) return ''
  return key.split('.').reduce((acc: any, part: string) => acc?.[part], item)
}

function getRowId(item: any, index: number) {
  return item?.[props.itemKey] ?? index
}

const filteredItems = computed(() => {
  const list = Array.isArray(props.items) ? props.items : []
  const q = props.search?.trim().toLowerCase()
  if (!q) return list
  return list.filter((item) => {
    try {
      return JSON.stringify(item).toLowerCase().includes(q)
    }
    catch {
      return false
    }
  })
})

const sortedItems = computed(() => {
  const list = [...filteredItems.value]
  if (!sortKey.value) return list
  const key = sortKey.value
  return list.sort((a, b) => {
    const av = getItemValue(a, key)
    const bv = getItemValue(b, key)
    if (av == null && bv == null) return 0
    if (av == null) return 1
    if (bv == null) return -1
    const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true })
    return sortDesc.value ? -cmp : cmp
  })
})

const totalPages = computed(() => {
  if (perPage.value <= 0) return 1
  return Math.max(1, Math.ceil(sortedItems.value.length / perPage.value))
})

watch(totalPages, (tp) => {
  if (page.value > tp) page.value = tp
})

const paginatedItems = computed(() => {
  if (perPage.value <= 0) return sortedItems.value
  const start = (page.value - 1) * perPage.value
  return sortedItems.value.slice(start, start + perPage.value)
})

const startRowIndex = computed(() => {
  if (perPage.value <= 0) return 0
  return (page.value - 1) * perPage.value
})

function toggleSort(header: DataTableHeader) {
  if (header.sortable === false) return
  if (sortKey.value === header.key) {
    if (sortDesc.value) {
      sortKey.value = null
      sortDesc.value = false
    }
    else {
      sortDesc.value = true
    }
  }
  else {
    sortKey.value = header.key
    sortDesc.value = false
  }
}

function isRowExpanded(item: any, idx: number): boolean {
  const rowId = getRowId(item, idx)
  return internalExpanded.value.some((e: any) => e === item || e === rowId || e?.[props.itemKey] === rowId)
}

function toggleExpand(item: any, idx: number) {
  const rowId = getRowId(item, idx)
  const exists = isRowExpanded(item, idx)
  const next = exists
    ? internalExpanded.value.filter((e: any) => e !== item && e !== rowId && e?.[props.itemKey] !== rowId)
    : [...internalExpanded.value, item]
  internalExpanded.value = next
  emit('update:expanded', next)
}

function alignClass(align?: string) {
  if (align === 'center') return 'text-center'
  if (align === 'end') return 'text-right'
  return 'text-left'
}
</script>

<template>
  <div class="tw-card overflow-hidden">
    <div v-if="$slots.top" class="border-b border-slate-100 px-5 py-4">
      <slot name="top" />
    </div>

    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-slate-200/80 text-sm">
        <thead
          :class="plainHeader
            ? 'bg-white text-slate-900 border-b border-slate-200'
            : 'bg-gradient-to-r from-[#0F766E] to-[#0D9488] text-white print:bg-none print:bg-slate-100 print:text-black'"
        >
          <tr>
            <th v-if="showExpand" class="w-10 px-3 py-3.5" />
            <th
              v-for="header in headers"
              :key="header.key"
              class="px-4 py-3.5 text-xs font-semibold tracking-wide whitespace-nowrap select-none print:text-black"
              :class="[
                alignClass(header.align),
                plainHeader ? 'text-slate-900' : 'text-white',
                header.sortable !== false
                  ? (plainHeader ? 'cursor-pointer hover:bg-slate-50 transition-colors' : 'cursor-pointer hover:bg-white/10 transition-colors')
                  : '',
              ]"
              @click="toggleSort(header)"
            >
              <span class="inline-flex items-center gap-1">
                <span>{{ header.title }}</span>
                <UiIcon
                  v-if="sortKey === header.key"
                  :name="sortDesc ? 'mdi-arrow-down' : 'mdi-arrow-up'"
                  size="14"
                  :color="plainHeader ? 'text-primary' : 'text-white'"
                />
              </span>
            </th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-100 bg-white">
          <tr v-if="loading">
            <td :colspan="headers.length + (showExpand ? 1 : 0)" class="p-0">
              <UiSkeleton :rows="5" />
            </td>
          </tr>

          <tr v-else-if="paginatedItems.length === 0">
            <td
              :colspan="headers.length + (showExpand ? 1 : 0)"
              class="px-4 py-12 text-center"
            >
              <slot name="no-data">
                <div class="flex flex-col items-center justify-center gap-2 text-slate-400">
                  <UiIcon name="mdi-database-off-outline" size="36" class="text-slate-300" />
                  <span class="text-sm font-medium">{{ noDataText }}</span>
                </div>
              </slot>
            </td>
          </tr>

          <template v-else v-for="(item, idx) in paginatedItems" :key="getRowId(item, startRowIndex + idx)">
            <tr
              class="transition-colors hover:bg-teal-50/35"
              @click="emit('click:row', $event, { item, index: startRowIndex + idx })"
            >
              <td v-if="showExpand" class="px-3 py-3 text-center" @click.stop="toggleExpand(item, startRowIndex + idx)">
                <button type="button" class="tw-btn-icon text-slate-500">
                  <UiIcon :name="isRowExpanded(item, startRowIndex + idx) ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="18" />
                </button>
              </td>
              <td
                v-for="header in headers"
                :key="header.key"
                class="px-4 py-3.5 text-slate-700 align-middle"
                :class="alignClass(header.align)"
              >
                <slot
                  :name="`item.${header.key}`"
                  :item="item"
                  :index="startRowIndex + idx"
                  :value="getItemValue(item, header.key)"
                >
                  {{ getItemValue(item, header.key) }}
                </slot>
              </td>
            </tr>

            <tr v-if="showExpand && isRowExpanded(item, startRowIndex + idx)" class="bg-slate-50/80">
              <td :colspan="headers.length + 1" class="px-6 py-4">
                <slot name="expanded-row" :item="item" :columns="headers" />
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <div
      v-if="!hideDefaultFooter && sortedItems.length > 0"
      class="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs text-slate-600"
    >
      <div class="flex items-center gap-2">
        <span class="text-slate-500">ສະແດງ:</span>
        <select
          v-model.number="perPage"
          class="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-primary focus:outline-none"
          @change="page = 1"
        >
          <option :value="5">5</option>
          <option :value="10">10</option>
          <option :value="25">25</option>
          <option :value="50">50</option>
          <option :value="-1">ທັງໝົດ</option>
        </select>
        <span class="text-slate-400">ແຖວ</span>
      </div>

      <div class="flex items-center gap-3">
        <span class="text-slate-500">
          {{ startRowIndex + 1 }}–{{ Math.min(startRowIndex + paginatedItems.length, sortedItems.length) }}
          ຈາກ <strong class="text-slate-700">{{ sortedItems.length }}</strong>
        </span>
        <div class="flex items-center gap-1">
          <button
            type="button"
            class="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer transition"
            :disabled="page <= 1"
            @click="page--"
          >
            <UiIcon name="mdi-chevron-left" size="16" />
          </button>
          <span class="rounded-lg bg-teal-50 px-2.5 py-1 font-semibold text-teal-700">
            {{ page }} / {{ totalPages }}
          </span>
          <button
            type="button"
            class="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer transition"
            :disabled="page >= totalPages"
            @click="page++"
          >
            <UiIcon name="mdi-chevron-right" size="16" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
