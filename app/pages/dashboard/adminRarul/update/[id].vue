<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const api = useApi()
const toast = useToast()

const user = ref<Record<string, any>>({})
const password = ref('')
const step = ref(1)

const data = [
  { id: 1, name: 'super_admin' },
  { id: 2, name: 'ministry_admin' },
  { id: 3, name: 'rural_admin' },
]

const id = computed(() => route.params.id)

const currentTitle = computed(() => {
  switch (step.value) {
    case 1:
      return 'ສ້າງທ້ອງຖີ້ມ'
    default:
      return 'ສ້າງ admin ຂອງທ້ອງຖີ້ມ'
  }
})

onMounted(async () => {
  try {
    const res = await api.get<Record<string, any>>(`/rarul_departmentOne/${id.value}`)
    user.value = res || {}
  }
  catch (err) {
    console.error(err)
  }
})

async function update() {
  try {
    const payload = {
      title: user.value.title,
      user_name: user.value.user_name,
      password: password.value,
      role: user.value.role,
    }
    await api.put(`/update-rural/${user.value.id}`, payload)
    router.back()
    toast.success('ສ້າງສຳເລັດແລ້ວ')
  }
  catch (error) {
    console.error(error)
  }
}
</script>

<template>
  <div class="py-6">
    <div class="tw-card mx-auto max-w-[600px] overflow-hidden">
      <div class="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <h2 class="text-lg font-semibold text-slate-800">{{ currentTitle }}</h2>
        <span class="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
          {{ step }}
        </span>
      </div>

      <div v-if="step === 1" class="space-y-4 p-6">
        <div>
          <label class="tw-label">ຊື່ຂອງ admin ຈັດການທ້ອງຖີ່ນ</label>
          <input
            v-model="user.user_name"
            type="text"
            placeholder="ຊື່ຂອງ admin ຈັດການທ້ອງຖີ່ນ"
            class="tw-input"
          >
        </div>
        <div>
          <label class="tw-label">ຊື່ພະແນກ</label>
          <input
            v-model="user.title"
            type="text"
            placeholder="ຊື່ພະແນກ"
            class="tw-input"
          >
        </div>
      </div>

      <div v-if="step === 2" class="space-y-4 p-6">
        <div>
          <label class="tw-label">ເລືອກສິດຂອງ admin</label>
          <select v-model="user.role" class="tw-input">
            <option value="" disabled>ເລືອກສິດຂອງ admin</option>
            <option v-for="opt in data" :key="opt.id" :value="opt.name">
              {{ opt.name }}
            </option>
          </select>
        </div>
        <div>
          <label class="tw-label">ລະຫັດຜ່ານ</label>
          <input
            v-model="password"
            type="password"
            placeholder="ລະຫັດຜ່ານ"
            class="tw-input"
          >
        </div>
      </div>

      <div class="flex items-center justify-between border-t border-slate-200 bg-slate-50/60 px-6 py-3.5">
        <button
          type="button"
          :disabled="step === 1"
          class="tw-btn-ghost disabled:opacity-40"
          @click="step--"
        >
          Back
        </button>

        <button
          v-if="step === 2"
          type="button"
          class="tw-btn-primary"
          @click="update"
        >
          ບັກທືນ
        </button>
        <button
          v-else
          type="button"
          class="tw-btn-primary"
          @click="step++"
        >
          ບັກທືນ
        </button>
      </div>
    </div>
  </div>
</template>
