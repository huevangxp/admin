<script setup lang="ts">
const router = useRouter()
const api = useApi()
const toast = useToast()
const provinceStore = useProvinceStore()

const province = ref<Record<string, any> | null>(null)
const loading = ref(false)
const user = reactive<Record<string, any>>({
  title: '',
  role: '',
})
const departmentDO = ref<any[]>([])
const step = ref(1)

const data = [
  { id: 1, name: 'super_admin' },
  { id: 2, name: 'ministry_admin' },
  { id: 3, name: 'rural_admin' },
]

const chooseProvince = computed(() => provinceStore.province)

const currentTitle = computed(() => {
  switch (step.value) {
    case 1:
      return 'ສ້າງທ້ອງຖີ້ມ'
    default:
      return 'ສ້າງ admin ຂອງທ້ອງຖີ້ມ'
  }
})

onMounted(() => {
  provinceStore.getProvince()
})

async function selectDepartment(e: Record<string, any> | null) {
  if (!e?.id) return
  try {
    const res = await api.get<any[]>(`/select-prepare-department/${e.id}`)
    departmentDO.value = res || []
  }
  catch (err) {
    console.error(err)
  }
}

async function create() {
  try {
    if (!province.value || !user.title || !user.password || !user.user_name || !user.role) {
      return toast.error('ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບ')
    }
    const payload = {
      province_id: province.value.id,
      province_title: province.value.province_title,
      pid: province.value.pid,
      profile: province.value.profile,
      title: user.title,
      user_name: user.user_name,
      password: user.password,
      role: user.role,
    }
    await api.post('/rarul_department', payload)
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
          <label class="tw-label">ເລືອກແຂວງ</label>
          <select
            v-model="province"
            class="tw-input"
            @change="selectDepartment(province)"
          >
            <option :value="null" disabled>ເລືອກແຂວງ</option>
            <option
              v-for="item in chooseProvince?.rows || []"
              :key="item.id"
              :value="item"
            >
              {{ item.province_title }}
            </option>
          </select>
        </div>

        <div>
          <label class="tw-label">ເລືອກຊື່ພະແນກ</label>
          <select v-model="user.title" class="tw-input">
            <option value="" disabled>ເລືອກຊື່ພະແນກ</option>
            <option
              v-for="dep in departmentDO"
              :key="dep.id ?? dep.title"
              :value="dep.title"
            >
              {{ dep.title }}
            </option>
          </select>
        </div>
      </div>

      <div v-if="step === 2" class="space-y-4 p-6">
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
            v-model="user.password"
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
          @click="create"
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
