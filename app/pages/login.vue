<script setup lang="ts">
definePageMeta({
  layout: 'black',
  middleware: ['un-auth'],
})

const authStore = useAuthStore()
const toast = useToast()

const rememberedUser = useCookie<string | null>('remembered_username')
const lang = ref<'lo' | 'en'>('lo')
const show = ref(false)
const rememberMe = ref(!!rememberedUser.value)
const errorMessage = ref('')

const user = reactive({
  user_name: rememberedUser.value || '',
  password: '',
})

const loading = computed(() => authStore.loading)

const copy = computed(() => {
  if (lang.value === 'en') {
    return {
      heading: 'Sign In to Government Portal',
      subtitle: 'Laos PDR Government Organizational Structure & Statistics Management System',
      ministry: 'Ministry of Home Affairs • Lao PDR',
      usernameLabel: 'Username',
      usernamePlaceholder: 'Enter your username',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      remember: 'Remember username',
      submit: 'Sign In',
      signingIn: 'Signing in...',
      requiredError: 'Please enter both username and password',
    }
  }
  return {
    heading: 'ເຂົ້າສູ່ລະບົບບໍລິຫານ',
    subtitle: 'ລະບົບຄຸ້ມຄອງສະຖິຕິກົງຈັກການຈັດຕັ້ງລັດຖະບານແຫ່ງ ສປປລາວ',
    ministry: 'ກະຊວງພາຍໃນ • ສາທາລະນະລັດ ປະຊາທິປະໄຕ ປະຊາຊົນລາວ',
    usernameLabel: 'ຊື່ຜູ້ໃຊ້',
    usernamePlaceholder: 'ປ້ອນຊື່ຜູ້ໃຊ້',
    passwordLabel: 'ລະຫັດຜ່ານ',
    passwordPlaceholder: 'ປ້ອນລະຫັດຜ່ານ',
    remember: 'ຈື່ຊື່ຜູ້ໃຊ້ໄວ້',
    submit: 'ເຂົ້າສູ່ລະບົບ',
    signingIn: 'ກຳລັງເຂົ້າສູ່ລະບົບ...',
    requiredError: 'ປ້ອນຊື່ ແລະ ລະຫັດຜ່ານ',
  }
})

async function login() {
  errorMessage.value = ''
  if (!user.user_name || !user.password) {
    errorMessage.value = copy.value.requiredError
    return toast.error(copy.value.requiredError)
  }

  rememberedUser.value = rememberMe.value ? user.user_name : null
  await authStore.isLogin({ ...user })
}
</script>

<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0F172A] p-4 sm:p-6">
    <!-- Full-Screen Lao Government Architectural Photograph -->
    <img
      src="/images/gov-hero.jpg"
      alt="Laos PDR Government Building"
      class="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
    >

    <!-- Institutional Dark Navy & Teal Gradient Overlay -->
    <div class="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0F172A]/90 via-[#0F172A]/75 to-[#0F766E]/80" />

    <!-- Top Language & Flag Bar -->
    <div class="absolute top-4 right-4 left-4 z-20 flex items-center justify-between sm:top-6 sm:right-8 sm:left-8">
      <div class="hidden items-center gap-2.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/90 ring-1 ring-white/15 backdrop-blur-md sm:inline-flex">
        <UiLaoFlag :width="20" :height="13" />
        <span>{{ copy.ministry }}</span>
      </div>

      <div class="ml-auto inline-flex items-center rounded-xl bg-white/10 p-1 ring-1 ring-white/20 backdrop-blur-md">
        <button
          type="button"
          class="rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer"
          :class="lang === 'lo' ? 'bg-teal-500 text-white shadow-xs' : 'text-white/80 hover:text-white'"
          @click="lang = 'lo'"
        >
          ລາວ
        </button>
        <button
          type="button"
          class="rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer"
          :class="lang === 'en' ? 'bg-teal-500 text-white shadow-xs' : 'text-white/80 hover:text-white'"
          @click="lang = 'en'"
        >
          EN
        </button>
      </div>
    </div>

    <!-- Glass-Style Institutional Login Card -->
    <div class="relative z-10 w-full max-w-[440px] overflow-hidden rounded-3xl border border-white/20 bg-white/95 shadow-2xl backdrop-blur-xl">
      <!-- Top Teal & Gold National Accent Bar -->
      <div class="h-1.5 w-full bg-gradient-to-r from-[#0F766E] via-[#0D9488] to-[#D97706]" />

      <!-- Loading Progress Bar -->
      <div v-if="loading" class="h-1 w-full overflow-hidden bg-teal-100">
        <div class="h-full w-1/2 animate-pulse bg-teal-600" />
      </div>

      <div class="px-7 pt-9 pb-8 sm:px-9">
        <!-- Official Unmodified National Emblem -->
        <div class="flex flex-col items-center text-center">
          <div class="flex h-24 w-24 items-center justify-center rounded-full bg-white p-2 shadow-md ring-4 ring-teal-500/15">
            <img
              src="/logo.png"
              alt="Official Ministry of Home Affairs Emblem"
              class="h-full w-full object-contain"
            >
          </div>
          <h1 class="mt-5 text-xl font-bold text-slate-900">
            {{ copy.heading }}
          </h1>
          <p class="mt-1.5 text-xs leading-relaxed text-slate-500">
            {{ copy.subtitle }}
          </p>
        </div>

        <!-- Inline Error Banner -->
        <div
          v-if="errorMessage"
          class="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          <UiIcon name="mdi-alert-circle-outline" size="18" class="shrink-0" />
          <span>{{ errorMessage }}</span>
        </div>

        <form class="mt-6 space-y-4" @submit.prevent="login">
          <div>
            <label class="tw-label">{{ copy.usernameLabel }}</label>
            <div class="relative">
              <span class="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                <UiIcon name="mdi-account-outline" size="18" />
              </span>
              <input
                v-model="user.user_name"
                type="text"
                :placeholder="copy.usernamePlaceholder"
                autocomplete="username"
                required
                class="tw-input pl-10"
              >
            </div>
          </div>

          <div>
            <label class="tw-label">{{ copy.passwordLabel }}</label>
            <div class="relative">
              <span class="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                <UiIcon name="mdi-lock-outline" size="18" />
              </span>
              <input
                v-model="user.password"
                :type="show ? 'text' : 'password'"
                :placeholder="copy.passwordPlaceholder"
                autocomplete="current-password"
                required
                class="tw-input pr-10 pl-10"
              >
              <button
                type="button"
                class="absolute inset-y-0 right-2.5 flex items-center px-1.5 text-slate-400 hover:text-slate-600 transition cursor-pointer"
                @click="show = !show"
              >
                <UiIcon :name="show ? 'mdi-eye-outline' : 'mdi-eye-off-outline'" size="18" />
              </button>
            </div>
          </div>

          <div class="flex items-center justify-between pt-0.5">
            <label class="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
              <input
                v-model="rememberMe"
                type="checkbox"
                class="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              >
              <span>{{ copy.remember }}</span>
            </label>
          </div>

          <div class="pt-2">
            <button
              type="submit"
              :disabled="loading"
              class="tw-btn-primary w-full py-3 text-sm"
            >
              <UiIcon v-if="loading" name="mdi-loading" size="18" class="animate-spin" />
              <UiIcon v-else name="mdi-login" size="18" />
              <span>{{ loading ? copy.signingIn : copy.submit }}</span>
            </button>
          </div>
        </form>
      </div>

      <div class="flex items-center justify-center gap-2 border-t border-slate-100 bg-slate-50/80 px-6 py-3.5 text-[11px] text-slate-500">
        <UiLaoFlag :width="16" :height="11" />
        <span>&copy; {{ new Date().getFullYear() }} {{ copy.ministry }}</span>
      </div>
    </div>
  </div>
</template>
