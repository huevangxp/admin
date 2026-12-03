<script setup lang="ts">
export interface BreadcrumbItem {
  label: string
  to?: string
}

withDefaults(defineProps<{
  title: string
  subtitle?: string
  icon?: string
  breadcrumbs?: BreadcrumbItem[]
  showBreadcrumbs?: boolean
}>(), {
  subtitle: '',
  icon: 'mdi-view-dashboard-outline',
  breadcrumbs: () => [],
  showBreadcrumbs: false,
})
</script>

<template>
  <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div class="min-w-0">
      <nav v-if="showBreadcrumbs && breadcrumbs.length" class="mb-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <NuxtLink to="/" class="inline-flex items-center gap-1 hover:text-primary transition">
          <UiIcon name="mdi-home-outline" size="14" />
          <span>ໜ້າຫຼັກ</span>
        </NuxtLink>
        <template v-for="(crumb, idx) in breadcrumbs" :key="idx">
          <UiIcon name="mdi-chevron-right" size="14" class="text-slate-300" />
          <NuxtLink
            v-if="crumb.to && idx < breadcrumbs.length - 1"
            :to="crumb.to"
            class="hover:text-primary transition"
          >
            {{ crumb.label }}
          </NuxtLink>
          <span v-else class="font-medium text-slate-700">{{ crumb.label }}</span>
        </template>
      </nav>

      <div class="flex items-center gap-3">
        <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-dark ring-1 ring-primary/20">
          <UiIcon :name="icon" size="24" />
        </div>
        <div class="min-w-0">
          <h1 class="truncate text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {{ title }}
          </h1>
          <p v-if="subtitle" class="mt-0.5 truncate text-xs text-slate-500 sm:text-sm">
            {{ subtitle }}
          </p>
        </div>
      </div>
    </div>

    <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2.5 shrink-0">
      <slot name="actions" />
    </div>
  </div>
</template>
