<script setup lang="ts">
const props = withDefaults(defineProps<{
  name?: string
  size?: string | number
  color?: string
}>(), {
  size: undefined,
  color: undefined,
})

const slots = useSlots()

const iconName = computed(() => {
  if (props.name) return props.name.trim()
  const slotNodes = slots.default?.()
  const text = slotNodes?.map(n => (typeof n.children === 'string' ? n.children : '')).join('').trim() || ''
  return text
})

const sizeStyle = computed(() => {
  if (!props.size) return undefined
  if (typeof props.size === 'number' || /^\d+$/.test(String(props.size))) {
    return { fontSize: `${props.size}px`, lineHeight: '1' }
  }
  const map: Record<string, string> = {
    'x-small': '14px',
    'small': '18px',
    'default': '22px',
    'large': '28px',
    'x-large': '34px',
  }
  return { fontSize: map[String(props.size)] || String(props.size), lineHeight: '1' }
})
</script>

<template>
  <i
    aria-hidden="true"
    class="mdi inline-flex items-center justify-center leading-none"
    :class="[iconName, color]"
    :style="sizeStyle"
  />
</template>
