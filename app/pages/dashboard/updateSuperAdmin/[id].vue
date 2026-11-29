<script setup lang="ts">
import type { UploadResponse } from '~/types'

definePageMeta({
  layout: 'black',
})

const route = useRoute()
const router = useRouter()
const api = useApi()
const toast = useToast()

const image = ref('')
const loading = ref(false)
const imageUrl = ref('')
const user = ref<Record<string, any>>({})
const password = ref('')

const items = [
  { id: 1, text: 'super_admin' },
  { id: 2, text: 'ministry_admin' },
  { id: 3, text: 'rural_admin' },
]

const id = computed(() => route.params.id)

onMounted(async () => {
  try {
    const res = await api.get<Record<string, any>>(`/user/${id.value}`)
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

async function updateAdmin() {
  try {
    const payload = {
      profile: imageUrl.value === '' ? user.value.profile : imageUrl.value,
      name: user.value.name,
      last_name: user.value.last_name,
      phone: user.value.phone,
      email: user.value.email,
      role: user.value.role,
      password: password.value,
    }
    await api.put(`/user/${id.value}`, payload)
    router.back()
    toast.success('ສຳເລັດ')
  }
  catch (error) {
    console.error(error)
  }
}
</script>

<template>
  <div class="min-h-screen py-8 px-4">
    <form class="tw-card mx-auto max-w-[800px] overflow-hidden" @submit.prevent="updateAdmin()">
      <div class="flex items-center gap-3 bg-gradient-to-r from-[#0F766E] to-[#0D9488] px-6 py-4 text-white">
        <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
          <UiIcon name="mdi-shield-crown-outline" size="22" color="text-white" />
        </div>
        <div>
          <h1 class="text-base font-bold">ແກ້ໄຂຂໍ້ມູນ Super Admin</h1>
          <p class="text-xs text-teal-100">Update Administrator Account</p>
        </div>
      </div>

      <div class="p-6 space-y-6">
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

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label class="tw-label">ຊື່</label>
            <input v-model="user.name" type="text" placeholder="ຊື່" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ນາມສະກຸນ</label>
            <input v-model="user.last_name" type="text" placeholder="ນາມສະກຸນ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ເບີ</label>
            <input v-model="user.phone" type="text" placeholder="ເບີ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ອີເມວ</label>
            <input v-model="user.email" type="email" placeholder="ອີເມວ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ສິດ</label>
            <select v-model="user.role" class="tw-input">
              <option value="" disabled>ເລືອກສິດ</option>
              <option v-for="opt in items" :key="opt.id" :value="opt.text">
                {{ opt.text }}
              </option>
            </select>
          </div>
          <div>
            <label class="tw-label">ຕຳແໜ່ງ</label>
            <input v-model="user.position" type="text" placeholder="ຕຳແໜ່ງ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ລະຫັດຜ່ານ</label>
            <input v-model="password" type="password" placeholder="ລະຫັດຜ່ານ" class="tw-input">
          </div>
        </div>
      </div>

      <div class="flex justify-end gap-2 border-t border-slate-200 bg-slate-50/60 px-6 py-4">
        <button type="button" class="tw-btn-danger-outline" @click="router.back()">
          ຍົກເລິກ
        </button>
        <button type="submit" class="tw-btn-primary">
          ບັນທຶກ
        </button>
      </div>
    </form>
  </div>
</template>
