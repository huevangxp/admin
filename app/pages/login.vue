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
      welcomeBack: 'Welcome back',
      heading: 'Sign in to Admin Portal',
      subtitle: 'Enter your government credentials to access organizational statistics and management tools.',
      systemTitle: 'Laos PDR Government Organizational Structure & Statistics Management System',
      systemTitleSub: 'ລະບົບຄຸ້ມຄອງສະຖິຕິກົງຈັກການຈັດຕັ້ງລັດຖະບານແຫ່ງ ສປປລາວ',
      ministry: 'Ministry of Home Affairs • Lao PDR',
      usernameLabel: 'Username',
      usernamePlaceholder: 'Enter your username',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      remember: 'Remember username',
      submit: 'Sign In',
      signingIn: 'Signing in...',
      requiredError: 'Please enter both username and password',
      highlights: [
        { icon: 'mdi-bank-outline', label: 'Central Ministries' },
        { icon: 'mdi-map-marker-radius-outline', label: 'Provinces & Districts' },
        { icon: 'mdi-file-chart-outline', label: 'Official Reports' },
      ],
    }
  }
  return {
    welcomeBack: 'ຍິນດີຕ້ອນຮັບ',
    heading: 'ເຂົ້າສູ່ລະບົບບໍລິຫານ',
    subtitle: 'ປ້ອນຊື່ຜູ້ໃຊ້ ແລະ ລະຫັດຜ່ານເພື່ອເຂົ້າຈັດການຂໍ້ມູນກົງຈັກການຈັດຕັ້ງລັດ.',
    systemTitle: 'ລະບົບຄຸ້ມຄອງສະຖິຕິກົງຈັກການຈັດຕັ້ງລັດຖະບານແຫ່ງ ສປປລາວ',
    systemTitleSub: 'Laos PDR Government Organizational Structure & Statistics Management System',
    ministry: 'ກະຊວງພາຍໃນ • ສາທາລະນະລັດ ປະຊາທິປະໄຕ ປະຊາຊົນລາວ',
    usernameLabel: 'ຊື່ຜູ້ໃຊ້',
    usernamePlaceholder: 'ປ້ອນຊື່ຜູ້ໃຊ້',
    passwordLabel: 'ລະຫັດຜ່ານ',
    passwordPlaceholder: 'ປ້ອນລະຫັດຜ່ານ',
    remember: 'ຈື່ຊື່ຜູ້ໃຊ້ໄວ້',
    submit: 'ເຂົ້າສູ່ລະບົບ',
    signingIn: 'ກຳລັງເຂົ້າສູ່ລະບົບ...',
    requiredError: 'ປ້ອນຊື່ ແລະ ລະຫັດຜ່ານ',
    highlights: [
      { icon: 'mdi-bank-outline', label: 'ຂັ້ນກະຊວງ' },
      { icon: 'mdi-map-marker-radius-outline', label: 'ຂັ້ນແຂວງ ແລະ ເມືອງ' },
      { icon: 'mdi-file-chart-outline', label: 'ລາຍງານສະຖິຕິທາງການ' },
    ],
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
  <div class="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-12">
    <!-- Left Visual Showcase Panel (Government Architecture Photograph) -->
    <section class="relative hidden flex-col justify-between overflow-hidden bg-[#0F172A] p-10 text-white lg:col-span-7 lg:flex xl:p-14">
      <img
        src="/images/gov-hero.jpg"
        alt="Laos PDR Government Building"
        class="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      >
      <div class="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0F172A]/95 via-[#0F172A]/65 to-[#0F766E]/60" />

      <!-- Top Official Badge -->
      <div class="relative z-10 flex items-center justify-between">
        <div class="inline-flex items-center gap-2.5 rounded-full bg-white/10 px-4 py-2 text-xs font-medium text-white/95 ring-1 ring-white/20 backdrop-blur-md">
          <UiLaoFlag :width="22" :height="15" />
          <span>{{ copy.ministry }}</span>
        </div>
      </div>

      <!-- Bottom Institutional Lockup -->
      <div class="relative z-10 max-w-xl space-y-6">
        <div class="inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-white/95 p-2 shadow-xl ring-4 ring-white/20">
          <img
            src="/logo.png"
            alt="Official Ministry of Home Affairs Emblem"
            class="h-full w-full object-contain"
          >
        </div>

        <div class="space-y-2.5">
          <h2 class="text-2xl font-bold leading-snug tracking-tight text-white xl:text-3xl">
            {{ copy.systemTitle }}
          </h2>
          <p class="text-sm leading-relaxed text-teal-100/90">
            {{ copy.systemTitleSub }}
          </p>
        </div>

        <div class="flex flex-wrap gap-3 pt-2">
          <div
            v-for="(item, idx) in copy.highlights"
            :key="idx"
            class="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-medium text-white ring-1 ring-white/15 backdrop-blur-sm"
          >
            <UiIcon :name="item.icon" size="17" color="text-teal-300" />
            <span>{{ item.label }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Right Clean Open Login Panel (No Card Container) -->
    <section class="relative flex min-h-screen flex-col justify-between bg-white px-6 py-8 sm:px-12 lg:col-span-5 lg:px-14 xl:px-20">
      <!-- Top Loading Indicator -->
      <div v-if="loading" class="absolute top-0 right-0 left-0 h-1 overflow-hidden bg-teal-100">
        <div class="h-full w-1/2 animate-pulse bg-teal-600" />
      </div>

      <!-- Top Bar: Mobile Emblem + Language Toggle -->
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 lg:hidden">
          <img src="/logo.png" alt="Lao Emblem" class="h-10 w-10 object-contain">
          <UiLaoFlag :width="20" :height="13" />
        </div>

        <div class="ml-auto inline-flex items-center rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            class="rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer"
            :class="lang === 'lo' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'"
            @click="lang = 'lo'"
          >
            ລາວ
          </button>
          <button
            type="button"
            class="rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer"
            :class="lang === 'en' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'"
            @click="lang = 'en'"
          >
            EN
          </button>
        </div>
      </div>

      <!-- Center Open Login Form (No Card Border / No Box Shadow) -->
      <div class="mx-auto my-auto w-full max-w-md py-10">
        <div class="mb-8">
          <span class="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
            <span class="h-1.5 w-1.5 rounded-full bg-teal-600" />
            {{ copy.welcomeBack }}
          </span>
          <h1 class="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {{ copy.heading }}
          </h1>
          <p class="mt-2 text-sm leading-relaxed text-slate-500">
            {{ copy.subtitle }}
          </p>
        </div>

        <!-- Inline Error Alert -->
        <div
          v-if="errorMessage"
          class="mb-6 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          <UiIcon name="mdi-alert-circle-outline" size="18" class="shrink-0" />
          <span>{{ errorMessage }}</span>
        </div>

        <form class="space-y-5" @submit.prevent="login">
          <div>
            <label class="tw-label">{{ copy.usernameLabel }}</label>
            <div class="relative">
              <span class="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                <UiIcon name="mdi-account-outline" size="19" />
              </span>
              <input
                v-model="user.user_name"
                type="text"
                :placeholder="copy.usernamePlaceholder"
                autocomplete="username"
                required
                class="tw-input py-3 pl-10"
              >
            </div>
          </div>

          <div>
            <label class="tw-label">{{ copy.passwordLabel }}</label>
            <div class="relative">
              <span class="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                <UiIcon name="mdi-lock-outline" size="19" />
              </span>
              <input
                v-model="user.password"
                :type="show ? 'text' : 'password'"
                :placeholder="copy.passwordPlaceholder"
                autocomplete="current-password"
                required
                class="tw-input py-3 pr-11 pl-10"
              >
              <button
                type="button"
                class="absolute inset-y-0 right-2.5 flex items-center px-1.5 text-slate-400 hover:text-slate-600 transition cursor-pointer"
                @click="show = !show"
              >
                <UiIcon :name="show ? 'mdi-eye-outline' : 'mdi-eye-off-outline'" size="19" />
              </button>
            </div>
          </div>

          <div class="flex items-center justify-between pt-1">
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
              class="tw-btn-primary w-full py-3.5 text-sm"
            >
              <UiIcon v-if="loading" name="mdi-loading" size="18" class="animate-spin" />
              <UiIcon v-else name="mdi-login" size="18" />
              <span>{{ loading ? copy.signingIn : copy.submit }}</span>
            </button>
          </div>
        </form>
      </div>

      <!-- Bottom Institutional Footer -->
      <footer class="flex items-center justify-between border-t border-slate-100 pt-5 text-xs text-slate-400">
        <span class="flex items-center gap-2">
          <UiLaoFlag :width="16" :height="11" />
          <span>&copy; {{ new Date().getFullYear() }} {{ copy.ministry }}</span>
        </span>
      </footer>
    </section>
  </div>
</template>
