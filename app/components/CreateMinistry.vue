<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
}>(), {
  title: 'ສ້າງຂໍ້ມູນ',
})

const router = useRouter()
</script>

<template>
  <div class="mx-auto max-w-2xl py-6">
    <div class="tw-card p-6">
      <div class="mb-4 flex items-center justify-between border-b border-slate-200 pb-4">
        <h2 class="text-lg font-semibold text-slate-800">{{ title }}</h2>
        <button type="button" class="tw-btn-danger-outline" @click="router.back()">
          ຍົກເລີກ
        </button>
      </div>
      <slot />
    </div>
  </div>
</template>
