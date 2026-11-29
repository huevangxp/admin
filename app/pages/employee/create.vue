<script setup lang="ts">
import type { UploadResponse } from '~/types'

const route = useRoute()
const router = useRouter()
const api = useApi()
const toast = useToast()

const entityId = computed(() => String(route.query.entityId || ''))
const level = computed(() => String(route.query.level || '0'))
const tableName = computed(() => String(route.query.tableName || ''))
const entityTitle = computed(() => String(route.query.title || ''))

const previewUrl = ref('')
const uploading = ref(false)
const saving = ref(false)

const positionOptions = ['ຫົວໜ້າ', 'ຄະນະ', 'ພະນັກງານ']

const form = reactive({
  profile: '',
  name: '',
  last_name: '',
  phone: '',
  position: 'ຫົວໜ້າ',
  address: '',
  details: '',
})

function triggerFileInput() {
  document.getElementById('emp-create-picture')?.click()
}

async function onFileChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  previewUrl.value = URL.createObjectURL(file)
  uploading.value = true
  try {
    const formData = new FormData()
    formData.append('file', file)
    const res = await api.post<UploadResponse>('upload', formData)
    form.profile = res?.url ?? ''
  }
  catch (err) {
    console.error(err)
    toast.error('ອັບໂຫຼດຮູບບໍ່ສຳເລັດ')
  }
  finally {
    uploading.value = false
  }
}

async function submitForm() {
  if (!entityId.value) {
    toast.error('ບໍ່ພົບຂໍ້ມູນໜ່ວຍງານອ້າງອີງ')
    return
  }
  if (!form.name.trim()) {
    toast.error('ກະລຸນາປ້ອນຊື່ສະມາຊິກ')
    return
  }
  saving.value = true
  try {
    await api.post('/employee', {
      from_db_id: entityId.value,
      profile: form.profile,
      name: form.name.trim(),
      last_name: form.last_name.trim(),
      phone: form.phone.trim(),
      position: form.position,
      address: form.address.trim(),
      details: form.details.trim(),
      level: level.value,
      table_name: tableName.value,
    })
    toast.success('ເພີ່ມສະມາຊິກສຳເລັດ')
    router.back()
  }
  catch (err) {
    console.error(err)
    toast.error('ບັນທຶກຂໍ້ມູນບໍ່ສຳເລັດ')
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="mx-auto l space-y-6">
    <form class="tw-card overflow-hidden" @submit.prevent="submitForm">
      <div class="flex items-center justify-between gap-3 bg-gradient-to-r from-[#0F766E] to-[#0D9488] px-6 py-4 text-white">
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <UiIcon name="mdi-account-plus-outline" size="22" color="text-white" />
          </div>
          <div>
            <h1 class="text-base font-bold">
              ເພີ່ມສະມາຊິກໃໝ່{{ entityTitle ? ` — ${entityTitle}` : '' }}
            </h1>
            <p class="text-xs text-teal-100">
              {{ tableName || 'ພະນັກງານ / ສະມາຊິກ' }}
            </p>
          </div>
        </div>
      </div>

      <div class="space-y-6 p-6">
        <input
          id="emp-create-picture"
          type="file"
          accept="image/*"
          class="hidden"
          @change="onFileChange"
        >

        <div class="flex flex-col items-center gap-2">
          <button
            type="button"
            class="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-teal-500/20 bg-teal-50 shadow-sm transition hover:opacity-90 cursor-pointer"
            @click="triggerFileInput"
          >
            <img
              v-if="previewUrl || form.profile"
              :src="previewUrl || form.profile"
              alt="preview"
              class="h-full w-full object-cover"
            >
            <UiIcon v-else name="mdi-camera-plus-outline" size="40" color="text-teal-600" />
          </button>
          <span class="text-xs text-slate-500">
            {{ uploading ? 'ກຳລັງອັບໂຫຼດຮູບ...' : 'ກົດເພື່ອເລືອກຮູບພາບ' }}
          </span>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label class="tw-label">ຊື່ *</label>
            <input v-model="form.name" type="text" required placeholder="ປ້ອນຊື່" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ນາມສະກຸນ</label>
            <input v-model="form.last_name" type="text" placeholder="ປ້ອນນາມສະກຸນ" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ເບີໂທລະສັບ</label>
            <input v-model="form.phone" type="text" placeholder="020 xxxx xxxx" class="tw-input">
          </div>
          <div>
            <label class="tw-label">ຕຳແໜ່ງ *</label>
            <select v-model="form.position" required class="tw-input">
              <option v-for="pos in positionOptions" :key="pos" :value="pos">
                {{ pos }}
              </option>
            </select>
          </div>
          <div class="sm:col-span-2">
            <label class="tw-label">ທີ່ຢູ່</label>
            <input v-model="form.address" type="text" placeholder="ບ້ານ, ເມືອງ, ແຂວງ" class="tw-input">
          </div>
          <div class="sm:col-span-2">
            <label class="tw-label">ປະຫວັດຫຍໍ້ / ລາຍລະອຽດ</label>
            <textarea v-model="form.details" rows="4" placeholder="ລາຍລະອຽດເພີ່ມເຕີມ..." class="tw-input" />
          </div>
        </div>
      </div>

      <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50/70 px-6 py-4">
        <button type="button" class="tw-btn-danger-outline" @click="router.back()">
          ຍົກເລິກ
        </button>
        <button type="submit" :disabled="saving || uploading" class="tw-btn-primary">
          <UiIcon v-if="saving" name="mdi-loading" size="18" class="animate-spin" />
          <span>ບັນທຶກສະມາຊິກ</span>
        </button>
      </div>
    </form>
  </div>
</template>
