<script setup lang="ts">
import type { UploadResponse } from '~/types'

definePageMeta({
  layout: 'black',
})

const router = useRouter()
const api = useApi()
const toast = useToast()

const image = ref('')
const imageUrl = ref('')
const uploading = ref(false)
const saving = ref(false)

const user = reactive({
  name: '',
  lastName: '',
  phone: '',
  email: '',
  status: '',
  role: 'super_admin',
  position: '',
  password: '',
})

const items = [
  { id: 1, text: 'super_admin' },
  { id: 2, text: 'ministry_admin' },
  { id: 3, text: 'rural_admin' },
]

async function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploading.value = true
  image.value = URL.createObjectURL(file)
  const formData = new FormData()
  formData.append('file', file)
  try {
    const res = await api.post<UploadResponse>('upload', formData)
    imageUrl.value = res?.url || ''
  }
  catch (err) {
    console.error(err)
    toast.error('ອັບໂຫຼດຮູບບໍ່ສຳເລັດ')
  }
  finally {
    uploading.value = false
  }
}

function getImage() {
  document.getElementById('picture')?.click()
}

async function createAdmin() {
  if (!user.name.trim() || !user.email.trim() || !user.password.trim()) {
    toast.error('ກະລຸນາປ້ອນຊື່, ອີເມວ ແລະ ລະຫັດຜ່ານ')
    return
  }
  saving.value = true
  try {
    await api.post('/user', {
      name: user.name.trim(),
      lastName: user.lastName.trim(),
      profile: imageUrl.value || '',
      phone: user.phone.trim(),
      email: user.email.trim(),
      status: user.status.trim(),
      role: user.role,
      position: user.position.trim(),
      password: user.password,
    })
    toast.success('ສ້າງບັນຊີສຳເລັດ')
    router.back()
  }
  catch (err) {
    console.error(err)
    toast.error('ບໍ່ສາມາດສ້າງບັນຊີໄດ້')
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="min-h-screen px-4 py-8">
    <form class="tw-card mx-auto max-w-[820px] overflow-hidden" @submit.prevent="createAdmin()">
      <div class="flex items-center gap-3 bg-gradient-to-r from-[#0F766E] to-[#0D9488] px-6 py-4 text-white">
        <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
          <UiIcon name="mdi-shield-crown-outline" size="22" color="text-white" />
        </div>
        <div>
          <h1 class="text-base font-bold">ສ້າງບັນຊີ Super Admin</h1>
          <p class="text-xs text-teal-100">Create Super Administrator Account</p>
        </div>
      </div>

      <div class="space-y-6 p-6">
        <input
          id="picture"
          type="file"
          accept="image/*"
          class="hidden"
          @change="onFileChange"
        >
        <div class="flex flex-col items-center gap-2">
          <button
            type="button"
            class="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-4 border-teal-500/20 bg-teal-50 shadow-sm transition hover:opacity-90 cursor-pointer"
            @click="getImage"
          >
            <img v-if="image && uploading" src="/loading.gif" alt="profile" class="h-full w-full object-cover">
            <img v-else-if="image" :src="image" alt="profile" class="h-full w-full object-cover">
            <UiIcon v-else name="mdi-camera-plus-outline" size="42" color="text-teal-600" />
          </button>
          <span class="text-xs text-slate-500">
            {{ uploading ? 'ກຳລັງອັບໂຫຼດຮູບ...' : 'ກົດເພື່ອເລືອກຮູບພາບ' }}
          </span>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label class="tw-label">ຊື່ *</label>
            <input v-model="user.name" type="text" required placeholder="ຊື່" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ນາມສະກຸນ</label>
            <input v-model="user.lastName" type="text" placeholder="ນາມສະກຸນ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ເບີໂທ</label>
            <input v-model="user.phone" type="text" placeholder="ເບີໂທ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ອີເມວ *</label>
            <input v-model="user.email" type="email" required placeholder="ອີເມວ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ສະຖານະ</label>
            <input v-model="user.status" type="text" placeholder="ສະຖານະ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ສິດ *</label>
            <select v-model="user.role" required class="tw-input">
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
            <label class="tw-label">ລະຫັດຜ່ານ *</label>
            <input v-model="user.password" type="password" required placeholder="ລະຫັດຜ່ານ" class="tw-input">
          </div>
        </div>
      </div>

      <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50/70 px-6 py-4">
        <button type="button" class="tw-btn-danger-outline" @click="router.back()">
          ຍົກເລິກ
        </button>
        <button type="submit" :disabled="saving || uploading" class="tw-btn-primary">
          <UiIcon v-if="saving" name="mdi-loading" size="18" class="animate-spin" />
          <span>ບັນທຶກ</span>
        </button>
      </div>
    </form>
  </div>
</template>
