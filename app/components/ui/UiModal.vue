<script setup lang="ts">
const props = withDefaults(defineProps<{
  modelValue: boolean
  maxWidth?: string | number
  persistent?: boolean
}>(), {
  maxWidth: '500px',
  persistent: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const maxWidthStyle = computed(() => {
  if (typeof props.maxWidth === 'number' || /^\d+$/.test(String(props.maxWidth))) {
    return `${props.maxWidth}px`
  }
  return String(props.maxWidth)
})

function onBackdropClick() {
  if (!props.persistent) {
    emit('update:modelValue', false)
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.modelValue && !props.persistent) {
    emit('update:modelValue', false)
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs overflow-y-auto"
        @click.self="onBackdropClick"
      >
        <div
          class="flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/5"
          :style="{ maxWidth: maxWidthStyle }"
        >
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
