<script setup lang="ts">
const route = useRoute()
const api = useApi()
const { formatDate } = useDateFormat()

const admin = ref<Record<string, any>>({})
const id = computed(() => route.params.id)

onMounted(async () => {
  try {
    const res = await api.get<Record<string, any>>(`/user/${id.value}`)
    admin.value = res || {}
  }
  catch (err) {
    console.error(err)
  }
})
</script>

<template>
  <div class="mx-auto max-w-[640px] space-y-6 py-4">
    <div class="tw-card p-6">
      <div class="flex flex-col gap-6 sm:flex-row">
        <div class="h-60 w-48 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
          <img
            :src="admin?.profile || '/logo.png'"
            alt="profile"
            class="h-full w-full object-cover"
          >
        </div>

        <div class="flex-1 space-y-3 text-sm text-slate-700">
          <div>
            <span class="font-bold text-slate-900">ຊື່:</span>
            <p class="mt-0.5">- {{ admin?.name }} {{ admin?.lastName }}</p>
          </div>
          <div>
            <span class="font-bold text-slate-900">ເບີ:</span>
            <p class="mt-0.5">- {{ admin?.phone }}</p>
          </div>
          <div>
            <span class="font-bold text-slate-900">ຕຳແໜງ:</span>
            <p class="mt-0.5">- {{ admin?.position }}</p>
          </div>
          <div>
            <span class="font-bold text-slate-900">ວັນທີສ້າງ:</span>
            <p class="mt-0.5">- {{ formatDate(admin?.createdAt) }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="tw-card space-y-4 p-6 text-sm text-slate-700">
      <div>
        <span class="font-semibold text-slate-900">ອີເມວ:</span>
        <p class="mt-1">{{ admin?.email }}</p>
      </div>
      <div>
        <span class="font-semibold text-slate-900">ທີ່ຢູ່:</span>
        <p class="mt-1 break-all">testtesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttest</p>
      </div>
      <div>
        <span class="font-semibold text-slate-900">ປະຫວັດຫຍໍ້:</span>
        <p class="mt-1 break-all">testtesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttesttest</p>
      </div>
    </div>
  </div>
</template>
