<script setup lang="ts">
const role = useCookie<string | null>('role')

onMounted(() => {
  if (role.value === 'ministry_admin') {
    navigateTo('/employee/central', { replace: true })
  }
  else {
    navigateTo('/employee/rural', { replace: true })
  }
})
</script>

<template>
  <div class="flex min-h-[40vh] items-center justify-center text-sm text-slate-500">
    ກຳລັງໂຫຼດໜ້າຈັດການພະນັກງານ...
  </div>
</template>
