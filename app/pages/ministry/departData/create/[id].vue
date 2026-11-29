<script setup lang="ts">
import type { UploadResponse } from '~/types'

definePageMeta({ layout: 'black' })

const api = useApi()
const toast = useToast()
const route = useRoute()
const router = useRouter()

const user = ref<Record<string, any>>({})
const images = ref<File | null>(null)
const image = ref('')
const imageUrl = ref('')
const loading = ref(false)
const bossRole = [
  { id: 1, value: 'ຫົວໜ້າ' },
  { id: 2, value: 'ຄະນະ' },
]

const id = computed(() => route.query.id as string | undefined)
const mid = computed(() => route.query.mId as string | undefined)

async function getOneMember() {
  try {
    const res = await api.get<Record<string, any>>(`/get-one-member/${mid.value}`)
    user.value = res ?? {}
  }
  catch (err) {
    console.error(err)
  }
}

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
    const data = {
      from_db_id: id.value,
      profile: imageUrl.value === '' ? user.value.profile : imageUrl.value,
      name: user.value.name,
      last_name: user.value.last_name,
      phone: user.value.phone,
      position: user.value.position,
      address: user.value.address,
      details: user.value.details,
      level: '2',
      table_name: 'ພະແນກ',
    }
    await api.post('/employee', data)
    toast.success('ສຳເລັດ')
    router.back()
  }
  catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  getOneMember()
})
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
          class="h-36 w-36 overflow-hidden rounded-full border-2 border-slate-200 bg-primary shadow-sm transition hover:opacity-90 cursor-pointer"
          @click="getImage"
        >
          <img
            v-if="loading"
            src="/loading.gif"
            alt="profile"
            class="h-full w-full object-cover"
          >
          <img
            v-else
            :src="image || user.profile || '/logo.png'"
            alt="profile"
            class="h-full w-full object-cover"
          >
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
          <label class="tw-label">ຕຳແໜງ</label>
          <select v-model="user.position" class="tw-input" required>
            <option value="" disabled>-- ເລືອກຕຳແໜງ --</option>
            <option v-for="item in bossRole" :key="item.id" :value="item.value">
              {{ item.value }}
            </option>
          </select>
        </div>

        <div class="md:col-span-2">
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
