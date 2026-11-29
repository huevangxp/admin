<script setup lang="ts">
const route = useRoute()
const router = useRouter()

const id = computed(() => route.query.id)
const pid = computed(() => route.query.pid)
</script>

<template>
  <div class="space-y-6 p-4 sm:p-6">
    <h1 class="text-3xl font-bold text-slate-800">ຈັດການຂໍ້ມູນຂອງພະແນກ</h1>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      <div
        class="tw-card group cursor-pointer p-5 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
        @click="router.push(`/rural/sector/${id}`)"
      >
        <div class="flex items-center gap-3 text-xl font-bold text-slate-800 group-hover:text-primary">
          <UiIcon name="mdi-vector-circle" size="26" color="text-primary" />
          <span>ຂະແໜງ</span>
        </div>
        <div class="mt-3 pl-9 text-sm text-slate-400">
          ເຂົ້າເບີ່ງລາຍລະອຽດ
        </div>
      </div>

      <div
        class="tw-card group cursor-pointer p-5 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
        @click="router.push(`/rural/cityOffice/data?id=${id}&pid=${pid}`)"
      >
        <div class="flex items-center gap-3 text-xl font-bold text-slate-800 group-hover:text-primary">
          <UiIcon name="mdi-city" size="26" color="text-primary" />
          <span>ເມືອງ</span>
        </div>
        <div class="mt-3 pl-9 text-sm text-slate-400">
          ເຂົ້າເບີ່ງລາຍລະອຽດ
        </div>
      </div>
    </div>
  </div>
</template>
