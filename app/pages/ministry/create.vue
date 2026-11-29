<script setup lang="ts">
const router = useRouter()

const images = ref<File | null>(null)
const image = ref('')
const user = ref<{
  username: string
  position: string
  workYears: string
  startYear: string | null
  endYear: string | null
}>({
  username: '',
  position: '',
  workYears: '',
  startYear: null,
  endYear: null,
})

const errors = ref<{
  username?: string
  position?: string
  workYears?: string
}>({})

function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  images.value = file
  image.value = URL.createObjectURL(file)
}

function getImage() {
  document.getElementById('picture')?.click()
}

function validateForm() {
  const nextErrors: typeof errors.value = {}
  if (!user.value.username.trim()) nextErrors.username = 'ກະລຸນາປ້ອນຊື່ຂອງສະມາຊິກ'
  if (!user.value.position.trim()) nextErrors.position = 'ກະລຸນາປ້ອນຕຳແໜ່ງ'
  if (!user.value.workYears.trim()) nextErrors.workYears = 'ກະລຸນາປ້ອນຂໍ້ມູນສະໄໝ'
  errors.value = nextErrors
  return Object.keys(nextErrors).length === 0
}
</script>

<template>
  <div class="w-full p-4 md:p-6">
    <form
      class="tw-card mx-auto max-w-lg overflow-hidden shadow-lg"
      @submit.prevent="validateForm"
    >
      <div class="bg-primary px-6 py-4 text-lg font-semibold text-white">
        ສ້າງສະມາຊິກຂອງກະຊວງ
      </div>

      <div class="flex flex-col items-center px-6 pt-6">
        <input
          id="picture"
          type="file"
          accept="image/*"
          class="hidden"
          @change="onFileChange"
        >
        <button
          type="button"
          class="group relative h-36 w-36 overflow-hidden rounded-full border-2 border-slate-200 bg-primary text-white shadow-sm transition hover:opacity-90 cursor-pointer flex items-center justify-center"
          @click="getImage"
        >
          <img
            v-if="image"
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

      <div class="space-y-4 p-6">
        <div>
          <label class="tw-label">ຊື່ຂອງສະມາຊິກ</label>
          <input
            v-model="user.username"
            type="text"
            class="tw-input"
            placeholder="ຊື່ຂອງສະມາຊິກ"
          >
          <p v-if="errors.username" class="mt-1 text-xs text-red-600">
            {{ errors.username }}
          </p>
        </div>

        <div>
          <label class="tw-label">ຕຳແໜ່ງ</label>
          <input
            v-model="user.position"
            type="text"
            class="tw-input"
            placeholder="ຕຳແໜ່ງ"
          >
          <p v-if="errors.position" class="mt-1 text-xs text-red-600">
            {{ errors.position }}
          </p>
        </div>

        <div>
          <label class="tw-label">ສະໄໝ</label>
          <input
            v-model="user.workYears"
            type="text"
            class="tw-input"
            placeholder="ສະໄໝ"
          >
          <p v-if="errors.workYears" class="mt-1 text-xs text-red-600">
            {{ errors.workYears }}
          </p>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <DataPicker v-model="user.startYear" label="ວັນທີເລີ່ມ" />
          <DataPicker v-model="user.endYear" label="ວັນທີສິ້ນສຸດ" />
        </div>
      </div>

      <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
        <button type="button" class="tw-btn-danger-outline" @click="router.back()">
          ຍົກເລິກ
        </button>
        <button type="submit" class="tw-btn-primary">
          ບັກທືນ
        </button>
      </div>
    </form>
  </div>
</template>
