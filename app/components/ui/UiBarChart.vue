<script setup lang="ts">
export interface BarChartItem {
  label: string
  value: number
  secondaryValue?: number
  secondaryLabel?: string
  color?: string
}

const props = withDefaults(defineProps<{
  title: string
  subtitle?: string
  icon?: string
  items: BarChartItem[]
  unit?: string
  barClass?: string
  maxItems?: number
}>(), {
  subtitle: '',
  icon: 'mdi-chart-bar',
  unit: '',
  barClass: 'bg-gradient-to-r from-teal-500 to-teal-600',
  maxItems: 8,
})

const visibleItems = computed(() =>
  [...props.items]
    .sort((a, b) => b.value - a.value)
    .slice(0, props.maxItems),
)

const maxValue = computed(() =>
  Math.max(1, ...visibleItems.value.map(i => i.value)),
)

const totalValue = computed(() =>
  props.items.reduce((sum, i) => sum + i.value, 0),
)
</script>

<template>
  <div class="tw-card flex flex-col p-5">
    <div class="mb-4 flex items-start justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
          <UiIcon :name="icon" size="20" />
        </div>
        <div>
          <h3 class="text-sm font-bold text-slate-900">{{ title }}</h3>
          <p v-if="subtitle" class="text-xs text-slate-500">{{ subtitle }}</p>
        </div>
      </div>
      <span class="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
        ລວມ {{ totalValue.toLocaleString() }} {{ unit }}
      </span>
    </div>

    <div v-if="visibleItems.length === 0" class="flex flex-1 flex-col items-center justify-center py-8 text-slate-400">
      <UiIcon name="mdi-chart-box-outline" size="32" class="mb-2 text-slate-300" />
      <span class="text-xs">ຍັງບໍ່ມີຂໍ້ມູນສະຖິຕິ</span>
    </div>

    <div v-else class="space-y-3">
      <div v-for="(item, idx) in visibleItems" :key="idx" class="space-y-1">
        <div class="flex items-center justify-between gap-2 text-xs">
          <span class="truncate font-medium text-slate-700" :title="item.label">
            {{ item.label }}
          </span>
          <div class="flex shrink-0 items-center gap-2">
            <span v-if="item.secondaryValue !== undefined" class="text-[11px] text-slate-400">
              {{ item.secondaryLabel }}: {{ item.secondaryValue }}
            </span>
            <span class="font-bold text-slate-900">
              {{ item.value.toLocaleString() }} {{ unit }}
            </span>
          </div>
        </div>
        <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            class="h-full rounded-full transition-all duration-500 ease-out"
            :class="item.color || barClass"
            :style="{ width: `${Math.max(4, Math.round((item.value / maxValue) * 100))}%` }"
          />
        </div>
      </div>
    </div>
  </div>
</template>
