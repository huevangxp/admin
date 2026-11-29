<script setup lang="ts">
withDefaults(defineProps<{
  rows?: number
}>(), {
  rows: 4,
})
</script>

<template>
  <div class="w-full animate-pulse space-y-3 p-4">
    <div class="h-5 w-1/3 rounded bg-slate-200" />
    <div v-for="n in rows" :key="n" class="h-10 w-full rounded bg-slate-100" />
  </div>
</template>
