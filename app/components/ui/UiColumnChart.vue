<script setup lang="ts">
export interface ColumnChartItem {
  label: string
  primary: number
  secondary: number
}

const props = withDefaults(defineProps<{
  title: string
  subtitle?: string
  icon?: string
  items: ColumnChartItem[]
  primaryLabel: string
  secondaryLabel: string
  primaryColor?: string
  secondaryColor?: string
  maxItems?: number
}>(), {
  subtitle: '',
  icon: 'mdi-chart-bar',
  primaryColor: '#0D9488',
  secondaryColor: '#0284C7',
  maxItems: 8,
})

const hoveredIdx = ref<number | null>(null)

const visibleItems = computed(() =>
  [...props.items]
    .sort((a, b) => (b.primary + b.secondary) - (a.primary + a.secondary))
    .slice(0, props.maxItems),
)

const maxValue = computed(() =>
  Math.max(1, ...visibleItems.value.flatMap(i => [i.primary, i.secondary])),
)

function barHeight(val: number) {
  if (val <= 0) return '2px'
  return `${Math.max(6, Math.round((val / maxValue.value) * 100))}%`
}
</script>

<template>
  <div class="tw-card flex flex-col p-5">
    <div class="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
          <UiIcon :name="icon" size="20" />
        </div>
        <div>
          <h3 class="text-sm font-bold text-slate-900">{{ title }}</h3>
          <p v-if="subtitle" class="text-xs text-slate-500">{{ subtitle }}</p>
        </div>
      </div>

      <!-- Series Legend -->
      <div class="flex items-center gap-3 text-xs font-medium text-slate-600">
        <span class="inline-flex items-center gap-1.5">
          <span class="h-2.5 w-2.5 rounded-xs" :style="{ backgroundColor: primaryColor }" />
          {{ primaryLabel }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="h-2.5 w-2.5 rounded-xs" :style="{ backgroundColor: secondaryColor }" />
          {{ secondaryLabel }}
        </span>
      </div>
    </div>

    <div v-if="visibleItems.length === 0" class="flex flex-1 flex-col items-center justify-center py-12 text-slate-400">
      <UiIcon name="mdi-chart-bar" size="36" class="mb-2 text-slate-300" />
      <span class="text-xs">ຍັງບໍ່ມີຂໍ້ມູນສະຖິຕິ</span>
    </div>

    <div v-else class="flex flex-1 flex-col justify-end pt-4">
      <!-- Plot Area -->
      <div class="relative flex h-56 items-end justify-around gap-2 border-b border-slate-200 px-2 pb-1">
        <!-- Horizontal Reference Gridlines -->
        <div class="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-slate-200/70" />
        <div class="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-slate-200/70" />

        <div
          v-for="(item, idx) in visibleItems"
          :key="idx"
          class="group relative flex h-full flex-1 flex-col items-center justify-end"
          @mouseenter="hoveredIdx = idx"
          @mouseleave="hoveredIdx = null"
        >
          <!-- Hover Tooltip -->
          <div
            v-if="hoveredIdx === idx"
            class="pointer-events-none absolute -top-2 z-20 -translate-y-full whitespace-nowrap rounded-xl bg-slate-900 px-3 py-2 text-[11px] text-white shadow-lg"
          >
            <p class="font-semibold">{{ item.label }}</p>
            <p class="mt-0.5 text-teal-300">{{ primaryLabel }}: {{ item.primary }}</p>
            <p class="text-sky-300">{{ secondaryLabel }}: {{ item.secondary }}</p>
          </div>

          <div class="flex h-full w-full max-w-[44px] items-end justify-center gap-1">
            <div class="flex h-full flex-1 flex-col items-center justify-end">
              <span class="mb-1 text-[10px] font-semibold text-slate-500">{{ item.primary }}</span>
              <div
                class="w-full rounded-t-md transition-all duration-300 group-hover:opacity-90"
                :style="{ height: barHeight(item.primary), backgroundColor: primaryColor }"
              />
            </div>
            <div class="flex h-full flex-1 flex-col items-center justify-end">
              <span class="mb-1 text-[10px] font-semibold text-slate-500">{{ item.secondary }}</span>
              <div
                class="w-full rounded-t-md transition-all duration-300 group-hover:opacity-90"
                :style="{ height: barHeight(item.secondary), backgroundColor: secondaryColor }"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- X-Axis Labels -->
      <div class="mt-2 flex justify-around gap-2 px-2">
        <div
          v-for="(item, idx) in visibleItems"
          :key="idx"
          class="flex-1 truncate text-center text-[11px] font-medium text-slate-500"
          :title="item.label"
        >
          {{ item.label }}
        </div>
      </div>
    </div>
  </div>
</template>
