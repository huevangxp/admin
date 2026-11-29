<script setup lang="ts">
withDefaults(defineProps<{
  icon?: string
  title?: string
  description?: string
}>(), {
  icon: 'mdi-folder-open-outline',
  title: 'ບໍ່ມີຂໍ້ມູນ',
  description: 'ຍັງບໍ່ມີລາຍການຂໍ້ມູນໃນລະບົບ',
})
</script>

<template>
  <div class="flex flex-col items-center justify-center px-6 py-12 text-center">
    <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 ring-8 ring-slate-50">
      <UiIcon :name="icon" size="32" />
    </div>
    <h3 class="text-sm font-bold text-slate-700">{{ title }}</h3>
    <p class="mt-1 max-w-xs text-xs text-slate-400">{{ description }}</p>
    <div v-if="$slots.action" class="mt-4">
      <slot name="action" />
    </div>
  </div>
</template>
