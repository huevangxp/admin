<script setup lang="ts">
</script>

<template>
  <div class="w-full p-4">
    <div class="tw-card mx-auto max-w-[800px] p-6">
      <h2 class="mb-5 text-lg font-bold text-slate-800">create admin for manage system</h2>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div class="sm:col-span-2">
          <label class="tw-label">identification</label>
          <input type="text" placeholder="identification" class="tw-input">
        </div>
        <div>
          <label class="tw-label">name</label>
          <input type="text" placeholder="name" class="tw-input">
        </div>
        <div>
          <label class="tw-label">last name</label>
          <input type="text" placeholder="last name" class="tw-input">
        </div>
        <div class="sm:col-span-2">
          <label class="tw-label">identification</label>
          <input type="text" placeholder="identification" class="tw-input">
        </div>
        <div class="sm:col-span-2">
          <label class="tw-label">identification</label>
          <input type="text" placeholder="identification" class="tw-input">
        </div>
      </div>

      <div class="mt-6 flex justify-end gap-2">
        <button type="button" class="tw-btn-danger">cancel</button>
        <button type="button" class="tw-btn-primary">create admin</button>
      </div>
    </div>
  </div>
</template>
