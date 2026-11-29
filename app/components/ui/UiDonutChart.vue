<script setup lang="ts">
export interface DonutSegment {
  label: string
  value: number
  color: string
}

const props = withDefaults(defineProps<{
  title: string
  subtitle?: string
  icon?: string
  segments: DonutSegment[]
  centerLabel?: string
  unit?: string
}>(), {
  subtitle: '',
  icon: 'mdi-chart-donut',
  centerLabel: 'ລວມທັງໝົດ',
  unit: '',
})

const hoveredIndex = ref<number | null>(null)

const total = computed(() =>
  props.segments.reduce((sum, s) => sum + Math.max(0, s.value), 0),
)

const radius = 64
const circumference = 2 * Math.PI * radius

const arcs = computed(() => {
  if (total.value <= 0) return []
  let offset = 0
  return props.segments.map((seg, index) => {
    const ratio = Math.max(0, seg.value) / total.value
    const dash = ratio * circumference
    const arc = {
      ...seg,
      index,
      percent: Math.round(ratio * 100),
      dashArray: `${dash} ${circumference - dash}`,
      dashOffset: -offset,
    }
    offset += dash
    return arc
  })
})

const activeSegment = computed(() =>
  hoveredIndex.value !== null ? arcs.value[hoveredIndex.value] : null,
)
</script>

<template>
  <div class="tw-card flex flex-col p-5">
    <div class="mb-4 flex items-center gap-2.5">
      <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
        <UiIcon :name="icon" size="20" />
      </div>
      <div class="min-w-0">
        <h3 class="truncate text-sm font-bold text-slate-900">{{ title }}</h3>
        <p v-if="subtitle" class="truncate text-xs text-slate-500">{{ subtitle }}</p>
      </div>
    </div>

    <div v-if="total <= 0" class="flex flex-1 flex-col items-center justify-center py-10 text-slate-400">
      <UiIcon name="mdi-chart-donut" size="36" class="mb-2 text-slate-300" />
      <span class="text-xs">ຍັງບໍ່ມີຂໍ້ມູນສະຖິຕິ</span>
    </div>

    <div v-else class="flex flex-1 flex-col items-center justify-center gap-5 sm:flex-row">
      <!-- SVG Ring -->
      <div class="relative flex h-44 w-44 shrink-0 items-center justify-center">
        <svg viewBox="0 0 160 160" class="h-full w-full -rotate-90">
          <circle
            cx="80"
            cy="80"
            :r="radius"
            fill="none"
            stroke="#f1f5f9"
            stroke-width="20"
          />
          <circle
            v-for="arc in arcs"
            :key="arc.index"
            cx="80"
            cy="80"
            :r="radius"
            fill="none"
            :stroke="arc.color"
            :stroke-width="hoveredIndex === arc.index ? 24 : 20"
            :stroke-dasharray="arc.dashArray"
            :stroke-dashoffset="arc.dashOffset"
            class="cursor-pointer transition-all duration-200"
            @mouseenter="hoveredIndex = arc.index"
            @mouseleave="hoveredIndex = null"
          />
        </svg>

        <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <span class="text-xl font-extrabold text-slate-900">
            {{ (activeSegment ? activeSegment.value : total).toLocaleString() }}
          </span>
          <span class="mt-0.5 max-w-[96px] truncate text-[11px] font-medium text-slate-500">
            {{ activeSegment ? `${activeSegment.percent}%` : centerLabel }}
          </span>
        </div>
      </div>

      <!-- Legend -->
      <div class="w-full flex-1 space-y-2.5">
        <div
          v-for="arc in arcs"
          :key="arc.index"
          class="flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs transition cursor-pointer"
          :class="hoveredIndex === arc.index ? 'bg-slate-100' : 'hover:bg-slate-50'"
          @mouseenter="hoveredIndex = arc.index"
          @mouseleave="hoveredIndex = null"
        >
          <div class="flex min-w-0 items-center gap-2">
            <span class="h-3 w-3 shrink-0 rounded-full" :style="{ backgroundColor: arc.color }" />
            <span class="truncate font-medium text-slate-700">{{ arc.label }}</span>
          </div>
          <div class="flex shrink-0 items-center gap-2">
            <span class="font-bold text-slate-900">{{ arc.value.toLocaleString() }} {{ unit }}</span>
            <span class="w-9 text-right text-[11px] font-semibold text-slate-400">{{ arc.percent }}%</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
