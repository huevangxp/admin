<script setup lang="ts">
const route = useRoute()

const showStandaloneBreadcrumb = computed(() => {
  const p = route.path.toLowerCase()
  if (p === '/login') return false
  if (p.includes('/print')) return false
  return true
})
</script>

<template>
  <div class="min-h-screen bg-slate-100">
    <div v-if="showStandaloneBreadcrumb" class="no-print mx-auto max-w-5xl px-4 pt-5 sm:px-6">
      <UiBreadcrumb />
    </div>
    <main class="w-full">
      <slot />
    </main>
  </div>
</template>
