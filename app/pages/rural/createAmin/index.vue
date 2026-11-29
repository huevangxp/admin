<script setup lang="ts">
definePageMeta({
  layout: 'black',
})

const api = useApi()
const route = useRoute()
const router = useRouter()
const toast = useToast()

const user = ref<{ username?: string; password?: string }>({})
const loading = ref(false)
const admin_id = useCookie<string | null>('userId')
const province_title = useCookie<string | null>('province_title')
const title = useCookie<string | null>('title')
const pid = useCookie<string | null>('pid')
const role = useCookie<string | null>('role')
const profile = useCookie<string | null>('profile')

const id = computed(() => route.params.id)

async function member() {
  try {
    if (!user.value.username || !user.value.password) {
      toast.error('ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບ')
      return
    }
    const payload = {
      username: user.value.username,
      password: user.value.password,
      role: role.value,
      title: province_title.value,
      text: title.value,
      pid: pid.value,
      admin_id: admin_id.value,
      profile: profile.value,
    }
    await api.post('/create-admin', payload)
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
    <form class="mx-auto mt-12 max-w-lg" @submit.prevent="member">
      <div class="tw-card overflow-hidden">
        <div class="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
          <div class="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
            <UiIcon name="mdi-account" size="22" />
          </div>
          <h1 class="text-lg font-semibold text-slate-800">ເພີ່ມ admin</h1>
        </div>

        <div class="space-y-4 p-5">
          <div>
            <label class="tw-label">ຊື່</label>
            <input
              v-model="user.username"
              type="text"
              required
              class="tw-input"
              placeholder="ຊື່"
            >
          </div>
          <div>
            <label class="tw-label">ລະຫັດຜ່ານ</label>
            <input
              v-model="user.password"
              type="password"
              required
              class="tw-input"
              placeholder="ລະຫັດຜ່ານ"
            >
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5">
          <button type="button" class="tw-btn-danger-outline" @click="router.back()">
            ຍົກເລິກ
          </button>
          <button type="submit" class="tw-btn-primary">
            ບັນທືກ
          </button>
        </div>
      </div>
    </form>
  </div>
</template>
