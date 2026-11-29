<script setup lang="ts">
import type { UploadResponse } from '~/types'

const route = useRoute()
const router = useRouter()
const api = useApi()
const toast = useToast()

const image = ref('')
const imageUrl = ref('')
const loading = ref(false)
const password = ref('')
const user = ref<Record<string, any>>({})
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
      return 'ສ້າງກະຊວງ'
    default:
      return 'ສ້າງ admin ຂອງກະຊວງ'
  }
})

onMounted(async () => {
  try {
    const res = await api.get<Record<string, any>>(`/ministry/${id.value}`)
    user.value = res || {}
  }
  catch (err) {
    console.error(err)
  }
})

async function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  loading.value = true
  image.value = URL.createObjectURL(file)
  const formData = new FormData()
  formData.append('file', file)
  try {
    const res = await api.post<UploadResponse>('upload', formData)
    imageUrl.value = res?.url || ''
  }
  catch (err) {
    console.error(err)
  }
  finally {
    loading.value = false
  }
}

function getImage() {
  document.getElementById('picture')?.click()
}

async function create() {
  try {
    const payload = {
      ministry_title: user.value.ministry_title,
      user_name: user.value.user_name,
      password: password.value,
      profile: imageUrl.value === '' ? user.value.profile : imageUrl.value,
      role: user.value.role,
    }
    await api.put(`/update-ministry/${id.value}`, payload)
    router.back()
    toast.success('ສຳເລັດ')
  }
  catch {
    toast.error('ອັບເດດບໍ່ສຳເລັດ')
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

      <div v-if="step === 1" class="space-y-5 p-6">
        <input
          id="picture"
          type="file"
          accept="image/*"
          class="hidden"
          @change="onFileChange"
        >
        <div class="flex justify-center">
          <button
            type="button"
            class="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-2 border-primary bg-primary transition hover:opacity-90 cursor-pointer"
            @click="getImage"
          >
            <img v-if="image && loading" src="/loading.gif" alt="profile" class="h-full w-full object-cover">
            <img v-else-if="image" :src="image" alt="profile" class="h-full w-full object-cover">
            <img v-else :src="user.profile || '/logo.png'" alt="profile" class="h-full w-full object-cover">
          </button>
        </div>

        <div>
          <label class="tw-label">ຊື່ກະຊວງ</label>
          <input
            v-model="user.ministry_title"
            type="text"
            placeholder="ຊື່ກະຊວງ"
            class="tw-input"
          >
        </div>
      </div>

      <div v-if="step === 2" class="space-y-4 p-6">
        <div>
          <label class="tw-label">ຊື່ຂອງ admin ຈັດການກະຊວງ</label>
          <input
            v-model="user.user_name"
            type="text"
            placeholder="ຊື່ຂອງ admin ຈັດການກະຊວງ"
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
