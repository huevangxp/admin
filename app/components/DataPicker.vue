<script setup lang="ts">
const props = withDefaults(defineProps<{
  label?: string
  modelValue?: string | null
}>(), {
  label: 'ວັນທີເລີ່ມ',
  modelValue: null,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | null): void
}>()

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value || null)
}
</script>

<template>
  <div class="w-full">
    <label v-if="label" class="tw-label">{{ label }}</label>
    <div class="relative">
      <span class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
        <UiIcon name="mdi-calendar" size="18" />
      </span>
      <input
        type="date"
        :value="props.modelValue || ''"
        class="tw-input pl-10"
        @input="onInput"
      >
    </div>
  </div>
</template>
