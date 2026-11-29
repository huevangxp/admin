<script setup lang="ts">
definePageMeta({ layout: 'black' })

const api = useApi()
const toast = useToast()
const router = useRouter()

const user = ref<{
  username: string
  password: string
}>({
  username: '',
  password: '',
})
const loading = ref(false)

const adminId = useCookie<string | null>('userId')
const title = useCookie<string | null>('title')
const role = useCookie<string | null>('role')
const profile = useCookie<string | null>('profile')

async function member() {
  try {
    if (!user.value.username || !user.value.password) {
      toast.error('ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບ')
      return
    }
    loading.value = true
    const data = {
      username: user.value.username,
      password: user.value.password,
      role: role.value,
      title: title.value,
      admin_id: adminId.value,
      profile: profile.value,
    }
    await api.post('/create-admin', data)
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
  <div class="w-full px-4 py-12">
    <form
      class="tw-card mx-auto max-w-lg overflow-hidden"
      @submit.prevent="member"
    >
      <div class="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
        <div class="flex h-10 w-10 items-center justify-center rounded-full bg-teal-600 text-white">
          <UiIcon name="mdi-account" size="22" color="text-white" />
        </div>
        <h2 class="text-lg font-semibold text-slate-800">ເພີ່ມ admin</h2>
      </div>

      <div class="space-y-4 p-6">
        <div>
          <label class="tw-label">ຊື່</label>
          <input
            v-model="user.username"
            type="text"
            class="tw-input"
            placeholder="ຊື່"
            required
          >
        </div>

        <div>
          <label class="tw-label">ລະຫັດຜ່ານ</label>
          <input
            v-model="user.password"
            type="text"
            class="tw-input"
            placeholder="ລະຫັດຜ່ານ"
            required
          >
        </div>
      </div>

      <div class="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
        <button type="button" class="tw-btn-danger-outline" @click="router.back()">
          ຍົກເລິກ
        </button>
        <button type="submit" class="tw-btn-primary" :disabled="loading">
          <UiIcon v-if="loading" name="mdi-loading" size="16" class="animate-spin" />
          <span>ບັນທືກ</span>
        </button>
      </div>
    </form>
  </div>
</template>
