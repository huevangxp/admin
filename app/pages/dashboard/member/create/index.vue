<script setup lang="ts">
import type { UploadResponse } from '~/types'

definePageMeta({
  layout: 'black',
})

const router = useRouter()
const api = useApi()
const toast = useToast()

const user = reactive<Record<string, any>>({})
const image = ref('')
const imageUrl = ref('')
const loading = ref(false)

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

async function member() {
  try {
    if (!imageUrl.value || !user.name || !user.last_name || !user.phone || !user.address) {
      return toast.error('ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບ')
    }
    const payload = {
      profile: imageUrl.value,
      position: '----',
      ...user,
    }
    await api.post('/create-member', payload)
    toast.success('ສຳເລັດ')
    router.back()
  }
  catch (error) {
    console.error(error)
  }
}
</script>

<template>
  <div class="min-h-screen py-8 px-4">
    <form class="tw-card mx-auto max-w-[800px] overflow-hidden" @submit.prevent="member">
      <div class="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
        <span class="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
          <UiIcon name="mdi-account" size="22" color="text-white" />
        </span>
        <h1 class="text-lg font-bold text-slate-800">ສ້າງສະມາຊິກ</h1>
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
            class="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-2 border-primary/30 bg-primary text-white transition hover:opacity-90 cursor-pointer"
            @click="getImage"
          >
            <img v-if="image && loading" src="/loading.gif" alt="profile" class="h-full w-full object-cover">
            <img v-else-if="image" :src="image" alt="profile" class="h-full w-full object-cover">
            <UiIcon v-else name="mdi-file-image-plus-outline" size="60" color="text-white" />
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
            <input v-model="user.phone" type="number" placeholder="ເບີໂທ" class="tw-input">
          </div>
          <div>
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
        <button type="submit" class="tw-btn-primary">
          ບັນທືກ
        </button>
      </div>
    </form>
  </div>
</template>
