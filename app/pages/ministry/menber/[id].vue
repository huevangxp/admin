<script setup lang="ts">
const api = useApi()
const toast = useToast()
const router = useRouter()

const dialogEmployee = ref(false)
const mid = ref<string | number>('')
const employeeDepartmentDO = ref<{ rows?: Record<string, any>[] }>({ rows: [] })

async function deleteEm(id: string | number) {
  try {
    await api.delete(`/department-member/${id}`)
    toast.success('ສຳເລັດ')
    const res = await api.get<any>(`/get-organization-member/${mid.value}`)
    employeeDepartmentDO.value = res ?? { rows: [] }
  }
  catch (err) {
    console.error(err)
  }
}

function updateEm(id: string | number) {
  router.push(`/ministry/department/update/${id}`)
}

async function openEmployee(id: string | number) {
  mid.value = id
  try {
    const res = await api.get<any>(`/get-organization-member/${id}`)
    employeeDepartmentDO.value = res ?? { rows: [] }
    dialogEmployee.value = true
  }
  catch (err) {
    console.error(err)
  }
}

defineExpose({
  openEmployee,
})
</script>

<template>
  <div>
    <UiModal v-model="dialogEmployee" max-width="95vw">
      <div class="flex items-center justify-between bg-primary px-6 py-4 text-white">
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-full bg-white text-primary">
            <UiIcon name="mdi-account" size="22" color="text-primary" />
          </div>
          <h2 class="text-lg font-semibold">ສະມາຊິກນອງກົມ</h2>
        </div>

        <button
          type="button"
          class="rounded-lg px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/15 cursor-pointer"
          @click="dialogEmployee = false"
        >
          ປິດ
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-6">
        <div class="divide-y divide-slate-200">
          <div
            v-for="(item, index) in employeeDepartmentDO?.rows ?? []"
            :key="index"
            class="flex flex-col gap-5 py-5 md:flex-row"
          >
            <div class="h-48 w-full shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 md:w-44">
              <img
                :src="item.profile || '/logo.png'"
                alt="profile"
                class="h-full w-full object-contain"
              >
            </div>

            <div class="flex-1 space-y-2">
              <div class="flex items-start justify-between gap-4">
                <h3 class="text-lg font-bold text-slate-800">
                  ທ່ານ {{ item.name }} {{ item.last_name }} ( {{ item.position }} )
                </h3>

                <div class="flex shrink-0 items-center gap-1">
                  <UiTooltip text="ລຶບ" position="top">
                    <button
                      type="button"
                      class="tw-btn-icon text-red-600 hover:bg-red-50"
                      @click.stop="deleteEm(item.id)"
                    >
                      <UiIcon name="mdi-delete" size="18" />
                    </button>
                  </UiTooltip>
                  <UiTooltip text="ແກ້ໄຂ" position="top">
                    <button
                      type="button"
                      class="tw-btn-icon text-emerald-600 hover:bg-emerald-50"
                      @click.stop="updateEm(item.id)"
                    >
                      <UiIcon name="mdi-pencil" size="18" />
                    </button>
                  </UiTooltip>
                </div>
              </div>

              <div class="space-y-1 text-sm text-slate-700">
                <p><span class="font-medium text-slate-900">ເບີໂທ:</span> {{ item.phone }}</p>
                <p><span class="font-medium text-slate-900">ທີ່ຢູ່:</span> {{ item.address }}</p>
                <p><span class="font-medium text-slate-900">ປະຫັວດ:</span> {{ item.details }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UiModal>
  </div>
</template>
