<script setup lang="ts">
const { formatDate } = useDateFormat()
</script>

<template>
  <div class="mt-10 grid grid-cols-2 gap-8 pt-6 text-center text-sm text-slate-800">
    <div class="space-y-12">
      <div>
        <p class="font-bold">ຫົວໜ້າກົມພັດທະນາບໍລິຫານ</p>
        <p class="mt-0.5 text-xs text-slate-500">Director General</p>
      </div>
      <div class="mx-auto w-48 border-b border-dotted border-slate-400 pt-4" />
    </div>
    <div class="space-y-12">
      <div>
        <p class="text-xs text-slate-500">ນະຄອນຫຼວງວຽງຈັນ, ວັນທີ {{ formatDate(new Date()) }}</p>
        <p class="mt-1 font-bold">ຜູ້ສັງລວມລາຍງານ</p>
        <p class="mt-0.5 text-xs text-slate-500">Prepared By</p>
      </div>
      <div class="mx-auto w-48 border-b border-dotted border-slate-400 pt-4" />
    </div>
  </div>
</template>
