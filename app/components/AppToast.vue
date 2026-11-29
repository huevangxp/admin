<script setup lang="ts">
const { state, close } = useToast()

let timer: ReturnType<typeof setTimeout> | null = null

watch(
  () => [state.value.show, state.value.message, state.value.color] as const,
  ([show]) => {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
    if (show && state.value.timeout > 0) {
      timer = setTimeout(() => {
        close()
      }, state.value.timeout)
    }
  },
  { immediate: true },
)

onUnmounted(() => {
  if (timer) clearTimeout(timer)
})

const colorClass = computed(() => {
  switch (state.value.color) {
    case 'success':
      return 'bg-emerald-600 text-white'
    case 'error':
      return 'bg-red-600 text-white'
    case 'warning':
      return 'bg-amber-500 text-white'
    default:
      return 'bg-primary text-white'
  }
})

const iconName = computed(() => {
  switch (state.value.color) {
    case 'success':
      return 'mdi-check-circle-outline'
    case 'error':
      return 'mdi-alert-circle-outline'
    case 'warning':
      return 'mdi-alert-outline'
    default:
      return 'mdi-information-outline'
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-2 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-2 opacity-0"
    >
      <div
        v-if="state.show"
        class="fixed top-4 right-4 z-[60] flex max-w-sm items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-lg"
        :class="colorClass"
        role="alert"
      >
        <UiIcon :name="iconName" size="20" />
        <span class="flex-1">{{ state.message }}</span>
        <button
          type="button"
          class="rounded-full p-1 hover:bg-white/20 transition cursor-pointer"
          @click="close"
        >
          <UiIcon name="mdi-close" size="16" />
        </button>
      </div>
    </Transition>
  </Teleport>
</template>
