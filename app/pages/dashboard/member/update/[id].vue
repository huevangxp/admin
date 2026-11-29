<script setup lang="ts">
import type { UploadResponse } from '~/types'

definePageMeta({
  layout: 'black',
})

const route = useRoute()
const router = useRouter()
const api = useApi()
const toast = useToast()

const user = ref<Record<string, any>>({})
const image = ref('')
const imageUrl = ref('')
const loading = ref(false)

const id = computed(() => route.params.id)

onMounted(async () => {
  try {
    const res = await api.get<Record<string, any>>(`/get-one-member/${id.value}`)
    user.value = res || {}
  }
  catch (err) {
    console.error(err)
  }
})

async function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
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
}

function getImage() {
  document.getElementById('picture')?.click()
}

async function updateData() {
  loading.value = true
  try {
    const payload = {
      profile: imageUrl.value === '' ? user.value.profile : imageUrl.value,
      name: user.value.name,
      last_name: user.value.last_name,
      phone: user.value.phone,
      position: user.value.position,
      address: user.value.address,
      details: user.value.details,
    }
    await api.put(`/update-member/${id.value}`, payload)
    toast.success('ສຳເລັດ')
    router.back()
  }
  catch (error) {
    console.error(error)
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen py-8 px-4">
    <form class="tw-card mx-auto max-w-[800px] overflow-hidden" @submit.prevent="updateData">
      <div class="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
        <span class="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
          <UiIcon name="mdi-account-edit" size="22" color="text-white" />
        </span>
        <h1 class="text-lg font-bold text-slate-800">ອັບເດດສະມາຊິກ</h1>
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
            <img
              :src="image || user.profile || '/logo.png'"
              alt="profile"
              class="h-full w-full object-cover"
            >
          </button>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label class="tw-label">ຊື່</label>
            <input v-model="user.name" type="text" placeholder="ຊື່" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ນາມສະກຸ່ມ</label>
            <input v-model="user.last_name" type="text" placeholder="ນາມສະກຸ່ມ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ເບີໂທ</label>
            <input v-model="user.phone" type="text" placeholder="ເບີໂທ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ຕຳແໜງ</label>
            <input v-model="user.position" type="text" placeholder="ຕຳແໜງ" class="tw-input">
          </div>
          <div class="md:col-span-2">
            <label class="tw-label">ທີ່ຢູ່</label>
            <input v-model="user.address" type="text" placeholder="ທີ່ຢູ່" class="tw-input">
          </div>
          <div class="md:col-span-2">
            <label class="tw-label">ປະຫັວດຫຍໍ້</label>
            <textarea
              v-model="user.details"
              rows="4"
              placeholder="ປະຫັວດຫຍໍ້"
              class="tw-input"
            />
          </div>
        </div>
      </div>

      <div class="flex justify-end gap-2 border-t border-slate-200 bg-slate-50/60 px-6 py-4">
        <button type="button" class="tw-btn-danger-outline" @click="router.back()">
          ຍົກເລິກ
        </button>
        <button type="submit" :disabled="loading" class="tw-btn-primary">
          <UiIcon v-if="loading" name="mdi-loading" size="18" class="animate-spin" />
          <span>ບັນທືກ</span>
        </button>
      </div>
    </form>
  </div>
</template>
