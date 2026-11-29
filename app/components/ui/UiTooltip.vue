<script setup lang="ts">
withDefaults(defineProps<{
  text?: string
  position?: 'top' | 'bottom' | 'left' | 'right'
}>(), {
  text: '',
  position: 'top',
})

const positionClasses: Record<string, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-1.5',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-1.5',
  left: 'right-full top-1/2 -translate-y-1/2 mr-1.5',
  right: 'left-full top-1/2 -translate-y-1/2 ml-1.5',
}
</script>

<template>
  <span class="relative inline-flex group">
    <slot />
    <span
      v-if="text"
      class="pointer-events-none absolute z-40 whitespace-nowrap rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100"
      :class="positionClasses[position]"
    >
      {{ text }}
    </span>
  </span>
</template>
