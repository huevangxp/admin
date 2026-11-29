<script setup lang="ts">
import type { UploadResponse } from '~/types'

definePageMeta({
  layout: 'black',
})

const api = useApi()
const route = useRoute()
const router = useRouter()
const toast = useToast()

const user = ref<Record<string, any>>({})
const images = ref<File | File[] | null>(null)
const image = ref('')
const url = ref('')
const imageUrl = ref('')
const loading = ref(false)

const bossRole = [
  { id: 1, value: 'ຫົວໜ້າ' },
  { id: 2, value: 'ຄະນະ' },
]

const id = computed(() => route.query.id)
const mid = computed(() => route.query.mId)

async function getOneMember() {
  try {
    const res = await api.get<Record<string, any>>(`/get-one-member/${mid.value}`)
    user.value = res ?? {}
  }
  catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  getOneMember()
})

function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0] ?? null
  images.value = file
  uploadImage(file)
}

async function uploadImage(files: File | File[] | null) {
  const file = Array.isArray(files) ? files[0] : files
  if (!file) return
  url.value = URL.createObjectURL(file)
  image.value = url.value
  const formData = new FormData()
  formData.append('file', file)
  loading.value = true
  try {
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
    const payload = {
      from_db_id: id.value,
      profile: imageUrl.value === '' ? user.value.profile : imageUrl.value,
      name: user.value.name,
      last_name: user.value.last_name,
      phone: user.value.phone,
      position: user.value.position,
      address: user.value.address,
      details: user.value.details,
      level: '4',
      table_name: 'ເມືອງ',
    }
    await api.post('/employee', payload)
    toast.success('ສຳເລັດ')
    router.back()
  }
  catch (error) {
    console.error(error)
  }
}
</script>

<template>
  <div class="p-4 sm:p-6">
    <form class="mx-auto max-w-3xl" @submit.prevent="member">
      <div class="tw-card overflow-hidden">
        <div class="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
          <div class="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
            <UiIcon name="mdi-account" size="22" />
          </div>
          <h1 class="text-lg font-semibold text-slate-800">ສ້າງສະມາຊິກ</h1>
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
            class="group relative h-36 w-36 overflow-hidden rounded-full border-4 border-primary/20 bg-primary/10 shadow transition hover:opacity-90"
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
            <img
              v-else
              :src="user.profile || '/logo.png'"
              alt="profile"
              class="h-full w-full object-cover"
            >
          </button>
        </div>

        <div class="grid grid-cols-1 gap-4 px-6 pb-6 md:grid-cols-2">
          <div>
            <label class="tw-label">ຊື່</label>
            <input v-model="user.name" type="text" required class="tw-input" placeholder="ຊື່">
          </div>
          <div>
            <label class="tw-label">ນາມສະກຸ່ມ</label>
            <input v-model="user.last_name" type="text" required class="tw-input" placeholder="ນາມສະກຸ່ມ">
          </div>
          <div>
            <label class="tw-label">ເບີໂທ</label>
            <input v-model="user.phone" type="number" required class="tw-input" placeholder="ເບີໂທ">
          </div>
          <div>
            <label class="tw-label">ຕຳແໜງ</label>
            <select v-model="user.position" required class="tw-input">
              <option value="" disabled>-- ເລືອກຕຳແໜງ --</option>
              <option v-for="r in bossRole" :key="r.id" :value="r.value">
                {{ r.value }}
              </option>
            </select>
          </div>
          <div class="md:col-span-2">
            <label class="tw-label">ທີ່ຢູ່</label>
            <input v-model="user.address" type="text" required class="tw-input" placeholder="ທີ່ຢູ່">
          </div>
          <div class="md:col-span-2">
            <label class="tw-label">ປະຫັວດຫຍໍ້</label>
            <textarea
              v-model="user.details"
              rows="4"
              required
              class="tw-input"
              placeholder="ປະຫັວດຫຍໍ້"
            />
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <button type="button" class="tw-btn-danger-outline" @click="router.back()">
            ຍົກເລິກ
          </button>
          <button type="submit" class="tw-btn-primary" :disabled="loading">
            ບັນທືກ
          </button>
        </div>
      </div>
    </form>
  </div>
</template>
