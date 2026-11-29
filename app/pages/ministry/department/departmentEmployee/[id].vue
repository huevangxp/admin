<script setup lang="ts">
// Original Nuxt 2 page (pages/ministry/department/departmentEmployee/_id.vue) was entirely commented out.
const route = useRoute()
const id = computed(() => route.params.id as string)
</script>

<template>
  <div :data-id="id" />
</template>
