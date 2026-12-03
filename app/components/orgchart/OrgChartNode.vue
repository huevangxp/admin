<script setup lang="ts">
defineOptions({ name: 'OrgChartNode' })

export type OrgNodeKind =
  | 'root'
  | 'ministry'
  | 'central_dept'
  | 'central_div'
  | 'province'
  | 'rural_dept'
  | 'sector'
  | 'district'
  | 'office'
  | 'unit'

export interface OrgChartTreeNode {
  key: string
  id: string | number
  kind: OrgNodeKind
  levelLabel: string
  title: string
  subtitle?: string
  to?: string
  deletable?: boolean
  children: OrgChartTreeNode[]
}

const props = defineProps<{
  node: OrgChartTreeNode
  expandedKeys: Record<string, boolean>
  canManage: boolean
  depth?: number
}>()

const emit = defineEmits<{
  (e: 'toggle', key: string): void
  (e: 'remove', node: OrgChartTreeNode): void
}>()

const hasChildren = computed(() => props.node.children.length > 0)
const isExpanded = computed(() => !!props.expandedKeys[props.node.key])
const isRoot = computed(() => (props.depth ?? 0) === 0)
</script>

<template>
  <div class="flex flex-col items-center">
    <!-- Node Card -->
    <div
      class="relative flex w-56 flex-col rounded-2xl border p-3 shadow-xs transition-all"
      :class="isRoot
        ? 'border-primary bg-gradient-to-br from-[#0F172A] to-[#0F766E] text-white shadow-md'
        : 'border-slate-200/90 bg-white text-slate-800 hover:border-primary/50 hover:shadow-md'"
    >
      <div class="flex items-center justify-between gap-2">
        <span
          class="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold"
          :class="isRoot ? 'bg-white/15 text-primary-light' : 'bg-primary/10 text-primary-dark'"
        >
          {{ node.levelLabel }}
        </span>

        <div class="flex items-center gap-1">
          <NuxtLink
            v-if="node.to"
            :to="node.to"
            class="inline-flex h-6 w-6 items-center justify-center rounded-lg transition"
            :class="isRoot ? 'text-slate-200 hover:bg-white/15 hover:text-white' : 'text-slate-400 hover:bg-slate-100 hover:text-primary-dark'"
            title="ເປີດເບິ່ງລາຍລະອຽດ"
          >
            <UiIcon name="mdi-open-in-new" size="14" />
          </NuxtLink>

          <button
            v-if="canManage && node.deletable"
            type="button"
            class="inline-flex h-6 w-6 items-center justify-center rounded-lg transition cursor-pointer"
            :class="isRoot ? 'text-red-200 hover:bg-red-500/30 hover:text-white' : 'text-red-500 hover:bg-red-50'"
            title="ລຶບອົງກອນ"
            @click.stop="emit('remove', node)"
          >
            <UiIcon name="mdi-delete-outline" size="15" />
          </button>
        </div>
      </div>

      <p
        class="mt-2 line-clamp-2 text-xs font-bold leading-snug"
        :class="isRoot ? 'text-white' : 'text-slate-900'"
        :title="node.title"
      >
        {{ node.title }}
      </p>

      <p
        v-if="node.subtitle"
        class="mt-0.5 truncate text-[10px]"
        :class="isRoot ? 'text-slate-200/80' : 'text-slate-400'"
      >
        {{ node.subtitle }}
      </p>

      <!-- Expand / Collapse footer -->
      <div
        v-if="hasChildren"
        class="mt-2.5 flex items-center justify-between border-t pt-2"
        :class="isRoot ? 'border-white/15' : 'border-slate-100'"
      >
        <span
          class="text-[10px] font-medium"
          :class="isRoot ? 'text-slate-200' : 'text-slate-500'"
        >
          {{ node.children.length }} ລາຍການຍ່ອຍ
        </span>

        <button
          type="button"
          class="inline-flex items-center gap-0.5 rounded-lg px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer"
          :class="isRoot
            ? 'bg-white/15 text-white hover:bg-white/25'
            : 'bg-primary/10 text-primary-dark hover:bg-primary hover:text-white'"
          @click.stop="emit('toggle', node.key)"
        >
          <span>{{ isExpanded ? 'ຫຍໍ້' : 'ຂະຫຍາຍ' }}</span>
          <UiIcon :name="isExpanded ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="13" />
        </button>
      </div>
    </div>

    <!-- Connector + Children -->
    <template v-if="hasChildren && isExpanded">
      <div class="h-5 w-px bg-slate-300" />
      <div class="relative flex items-start justify-center gap-4">
        <div
          v-for="(child, idx) in node.children"
          :key="child.key"
          class="relative flex flex-col items-center pt-5"
        >
          <!-- Horizontal connector bar -->
          <div
            v-if="node.children.length > 1"
            class="absolute top-0 h-px bg-slate-300"
            :class="{
              'left-1/2 right-0': idx === 0,
              'left-0 right-1/2': idx === node.children.length - 1,
              'left-0 right-0': idx > 0 && idx < node.children.length - 1,
            }"
          />
          <!-- Vertical stub down to child -->
          <div class="absolute top-0 left-1/2 h-5 w-px -translate-x-1/2 bg-slate-300" />

          <OrgChartNode
            :node="child"
            :expanded-keys="expandedKeys"
            :can-manage="canManage"
            :depth="(depth ?? 0) + 1"
            @toggle="emit('toggle', $event)"
            @remove="emit('remove', $event)"
          />
        </div>
      </div>
    </template>
  </div>
</template>
