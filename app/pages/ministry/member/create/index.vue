<script setup lang="ts">
import type { UploadResponse } from '~/types'

definePageMeta({ layout: 'black' })

const api = useApi()
const toast = useToast()
const router = useRouter()

const user = ref<Record<string, any>>({})
const images = ref<File | null>(null)
const image = ref('')
const imageUrl = ref('')
const loading = ref(false)

async function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  images.value = file
  loading.value = true
  try {
    image.value = URL.createObjectURL(file)
    const formData = new FormData()
    formData.append('file', file)
    const res = await api.post<UploadResponse>('upload', formData)
    imageUrl.value = res?.url ?? ''
  }
  catch (error) {
    console.error(error)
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
    if (
      !imageUrl.value
      || !user.value.name
      || !user.value.last_name
      || !user.value.phone
      || !user.value.address
    ) {
      toast.error('ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບ')
      return
    }
    const data = {
      profile: imageUrl.value,
      db_status: 'ministry_member',
      position: 'ລໍຖ້າ',
      ...user.value,
    }
    await api.post('/create-member', data)
    toast.success('ສຳເລັດ')
    router.back()
  }
  catch (error) {
    console.error(error)
  }
}
</script>

<template>
  <div class="w-full p-4 md:p-6">
    <form class="tw-card mx-auto max-w-3xl overflow-hidden" @submit.prevent="member">
      <div class="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
        <div class="flex h-10 w-10 items-center justify-center rounded-full bg-teal-600 text-white">
          <UiIcon name="mdi-account" size="22" color="text-white" />
        </div>
        <h2 class="text-lg font-semibold text-slate-800">ສ້າງສະມາຊິກ</h2>
      </div>

      <input
        id="picture"
        type="file"
        accept="image/*"
        class="hidden"
        @change="onFileChange"
      >

      <div class="flex justify-center py-6">
        <button
          type="button"
          class="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-2 border-slate-200 bg-primary text-white shadow-sm transition hover:opacity-90 cursor-pointer"
          @click="getImage"
        >
          <img
            v-if="image && loading"
            src="/loading.gif"
            alt="profile"
            class="h-full w-full object-cover"
          >
          <img
            v-else-if="image"
            :src="image"
            alt="profile"
            class="h-full w-full object-cover"
          >
          <UiIcon
            v-else
            name="mdi-file-image-plus-outline"
            size="64"
            color="text-white"
          />
        </button>
      </div>

      <div class="grid grid-cols-1 gap-4 px-6 pb-6 md:grid-cols-2">
        <div>
          <label class="tw-label">ຊື່</label>
          <input
            v-model="user.name"
            type="text"
            class="tw-input"
            placeholder="ຊື່"
            required
          >
        </div>

        <div>
          <label class="tw-label">ນາມສະກຸ່ມ</label>
          <input
            v-model="user.last_name"
            type="text"
            class="tw-input"
            placeholder="ນາມສະກຸ່ມ"
            required
          >
        </div>

        <div>
          <label class="tw-label">ເບີໂທ</label>
          <input
            v-model="user.phone"
            type="number"
            class="tw-input"
            placeholder="ເບີໂທ"
            required
          >
        </div>

        <div>
          <label class="tw-label">ທີ່ຢູ່</label>
          <input
            v-model="user.address"
            type="text"
            class="tw-input"
            placeholder="ທີ່ຢູ່"
            required
          >
        </div>

        <div class="md:col-span-2">
          <label class="tw-label">ປະຫັວດຫຍໍ້</label>
          <textarea
            v-model="user.details"
            rows="4"
            class="tw-input"
            placeholder="ປະຫັວດຫຍໍ້"
            required
          />
        </div>
      </div>

      <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
        <button type="button" class="tw-btn-danger-outline" @click="router.back()">
          ຍົກເລິກ
        </button>
        <button type="submit" class="tw-btn-primary" :disabled="loading">
          ບັນທືກ
        </button>
      </div>
    </form>
  </div>
</template>
