<script setup lang="ts">
import type { NavItem } from '~/types'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const { formatDate } = useDateFormat()

const VERSION = '2.0.0'
const dialog = ref(false)
const sidebarCollapsed = ref(false)
const mobileOpen = ref(false)
const notifOpen = ref(false)
const openGroups = ref<Record<string, boolean>>({})

const name = useCookie<string | null>('name')
const id = useCookie<string | null>('userId')
const provinceTitle = useCookie<string | null>('province_title')
const profile = useCookie<string | null>('profile')
const role = useCookie<string | null>('role')
const title = useCookie<string | null>('title')
const pid = useCookie<string | null>('pid')

const ruralItems: NavItem[] = [
  { icon: 'mdi-account-cog-outline', title: 'ຈັດການ admin', to: '/rural/admin' },
  { icon: 'mdi-account-group-outline', title: 'ຈັດການສະມາຊິກ', to: '/rural/member' },
  {
    icon: 'mdi-file-chart-outline',
    title: 'ລາຍງານ',
    children: [
      { icon: 'mdi-home-city-outline', title: 'ເມືອງ', to: '/reports/rural/sector' },
      { icon: 'mdi-chart-box-outline', title: 'ຂະແໜງ', to: '/reports/rural' },
    ],
  },
]

const ministryItems: NavItem[] = [
  { icon: 'mdi-account-cog-outline', title: 'ຈັດການ admin', to: '/ministry/admin' },
  { icon: 'mdi-account-group-outline', title: 'ຈັດການສະມາຊິກ', to: '/ministry/member' },
  { icon: 'mdi-file-chart-outline', title: 'ລາຍງານ', to: '/reports/ministry' },
]

const superAdminItems: NavItem[] = [
  { icon: 'mdi-view-dashboard-outline', title: 'ໜ້າຫຼັກ', to: '/' },
  {
    icon: 'mdi-database-outline',
    title: 'ຈັດການຂໍ້ມູນພື້ນຖານ',
    children: [
      { icon: 'mdi-bank-outline', title: 'ຈັດການຂໍ້ມູນກະຊວງ', to: '/dashboard/dataMinistry' },
      { icon: 'mdi-map-marker-radius-outline', title: 'ຈັດການຂໍ້ມູນແຂວງ', to: '/dashboard/dataRarul' },
      { icon: 'mdi-shield-account-outline', title: 'ຈັດການຂໍ້ມູນສິດ', to: '/dashboard/role' },
    ],
  },
  {
    icon: 'mdi-account-key-outline',
    title: 'ຂໍ້ມູນສິດທິການໃຊ້ລະບົບ',
    children: [
      { icon: 'mdi-shield-crown-outline', title: 'ຂໍ້ມູນ super admin', to: '/dashboard/create' },
      { icon: 'mdi-account-tie-outline', title: 'admin ສູນກາງ', to: '/dashboard/adminMinistry' },
      { icon: 'mdi-account-box-outline', title: 'admin ທ້ອງຖີ່ນ', to: '/dashboard/adminRarul' },
    ],
  },
  { icon: 'mdi-bank-outline', title: 'ກົມຈັດຕັ້ງຂັ້ນສູນກາງ', to: '/ministry' },
  {
    icon: 'mdi-file-chart-outline',
    title: 'ລາຍງານ',
    children: [
      { icon: 'mdi-chart-pie-outline', title: 'ທ້ອງຖີ່ນຂັ້ນເມືອງ', to: '/reports/allSystem' },
      { icon: 'mdi-chart-bar', title: 'ຂັ້ນສູນກາງ', to: '/reports/allMinistry' },
      { icon: 'mdi-chart-donut', title: 'ທ້ອງຖີ່ນຂັ້ນແຂວງ', to: '/reports/allRural' },
    ],
  },
]

const activeMenu = computed<NavItem[]>(() => {
  if (role.value === 'super_admin') return superAdminItems
  if (role.value === 'rural_admin') return ruralItems
  if (role.value === 'ministry_admin') return ministryItems
  return []
})

const roleBadge = computed(() => {
  if (role.value === 'super_admin') return { label: 'Super Admin', lao: 'ຜູ້ດູແລລະບົບສູງສຸດ', cls: 'bg-teal-50 text-teal-700 ring-teal-600/20' }
  if (role.value === 'ministry_admin') return { label: 'Ministry Admin', lao: 'ຜູ້ດູແລຂັ້ນກະຊວງ', cls: 'bg-sky-50 text-sky-700 ring-sky-600/20' }
  if (role.value === 'rural_admin') return { label: 'Rural Admin', lao: 'ຜູ້ດູແລຂັ້ນແຂວງ', cls: 'bg-amber-50 text-amber-700 ring-amber-600/20' }
  return { label: role.value || 'User', lao: 'ຜູ້ໃຊ້ລະບົບ', cls: 'bg-slate-100 text-slate-600 ring-slate-500/20' }
})

const notifications = computed(() => [
  {
    id: 1,
    icon: 'mdi-shield-check-outline',
    color: 'bg-teal-50 text-teal-600',
    title: 'ເຊື່ອມຕໍ່ລະບົບສຳເລັດ',
    desc: `ເຂົ້າສູ່ລະບົບໃນສິດ ${roleBadge.value.label}`,
    time: formatDate(new Date()),
  },
  {
    id: 2,
    icon: 'mdi-file-chart-outline',
    color: 'bg-sky-50 text-sky-600',
    title: 'ລາຍງານສະຖິຕິພ້ອມໃຊ້ງານ',
    desc: 'ສາມາດພິມແບບຟອມ A4 ແລະ ສົ່ງອອກ Excel ໄດ້',
    time: `v${VERSION}`,
  },
])

const hasCustomFlowBar = computed(() => {
  const p = route.path.replace(/\/+$/, '')
  return (
    /^\/rural\/department\/[^/]+$/.test(p)
    || /^\/rural\/department\/departmentType\/[^/]+$/.test(p)
    || /^\/rural\/city\/[^/]+$/.test(p)
    || /^\/rural\/cityOffice\/[^/]+$/.test(p)
    || /^\/rural\/sector\/[^/]+$/.test(p)
    || /^\/rural\/cityUnit\/[^/]+$/.test(p)
  )
})

function isActive(to?: string) {
  if (!to) return false
  if (to === '/') return route.path === '/'
  return route.path === to || route.path.startsWith(`${to}/`)
}

function isGroupActive(item: NavItem) {
  return !!item.children?.some(c => isActive(c.to))
}

watch(
  () => route.path,
  () => {
    notifOpen.value = false
    for (const item of activeMenu.value) {
      if (item.children && isGroupActive(item)) {
        openGroups.value[item.title] = true
      }
    }
  },
  { immediate: true },
)

function toggleGroup(groupTitle: string) {
  if (sidebarCollapsed.value) {
    sidebarCollapsed.value = false
    openGroups.value[groupTitle] = true
    return
  }
  openGroups.value[groupTitle] = !openGroups.value[groupTitle]
}

function moveMinistry() {
  router.push(`/ministry/department/${id.value}`)
  mobileOpen.value = false
}

function confirmLogout() {
  authStore.clearSessionCookies()
  dialog.value = false
  router.push('/login')
}
</script>

<template>
  <div class="flex min-h-screen bg-slate-100 text-slate-800">
    <!-- Mobile Sidebar Backdrop -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="mobileOpen"
        class="fixed inset-0 z-30 bg-slate-900/55 backdrop-blur-xs lg:hidden"
        @click="mobileOpen = false"
      />
    </Transition>

    <!-- Elegant Dark Navy Institutional Sidebar -->
    <aside
      v-if="role === 'super_admin' || role === 'rural_admin' || role === 'ministry_admin'"
      class="no-print fixed inset-y-0 left-0 z-40 flex flex-col bg-[#0F172A] text-slate-200 shadow-2xl transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:shadow-none"
      :class="[
        sidebarCollapsed ? 'w-20' : 'w-72',
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
      ]"
    >
      <!-- Top Institutional Brand Header -->
      <div class="flex h-16 items-center justify-between border-b border-slate-800/90 px-3.5">
        <NuxtLink to="/" class="flex items-center gap-3 overflow-hidden">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 p-1 ring-1 ring-teal-400/30">
            <img
              :src="role === 'super_admin' ? '/logo.png' : (profile || '/logo.png')"
              alt="Lao PDR Emblem"
              class="h-full w-full rounded-lg object-cover"
            >
          </div>
          <div v-if="!sidebarCollapsed" class="min-w-0">
            <div class="flex items-center gap-1.5">
              <UiLaoFlag :width="16" :height="11" />
              <p class="truncate text-xs font-bold tracking-wider text-white">
                LAO PDR ADMIN
              </p>
            </div>
            <p class="mt-0.5 truncate text-[11px] text-teal-400">
              ກົງຈັກການຈັດຕັ້ງລັດ
            </p>
          </div>
        </NuxtLink>

        <button
          type="button"
          class="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer lg:inline-flex"
          :title="sidebarCollapsed ? 'ຂະຫຍາຍເມນູ' : 'ຫຍໍ້ເມນູ'"
          @click="sidebarCollapsed = !sidebarCollapsed"
        >
          <UiIcon :name="sidebarCollapsed ? 'mdi-chevron-right' : 'mdi-chevron-left'" size="20" />
        </button>
      </div>

      <!-- Navigation Menu -->
      <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
        <!-- Quick Manage Data shortcut for ministry_admin -->
        <UiTooltip v-if="role === 'ministry_admin'" :text="sidebarCollapsed ? 'ຈັດການຂໍ້ມູນ' : ''" position="right" class="w-full">
          <button
            type="button"
            class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800/80 hover:text-white transition cursor-pointer"
            :class="sidebarCollapsed ? 'justify-center' : ''"
            @click="moveMinistry"
          >
            <UiIcon name="mdi-database-edit-outline" size="20" class="shrink-0 text-teal-400" />
            <span v-if="!sidebarCollapsed" class="truncate">ຈັດການຂໍ້ມູນ</span>
          </button>
        </UiTooltip>

        <!-- Interactive Laos Provincial Hierarchy Sidebar Section (rural_admin) -->
        <UiRuralSidebarNav
          v-if="role === 'rural_admin'"
          :collapsed="sidebarCollapsed"
          @expand="sidebarCollapsed = false"
          @navigate="mobileOpen = false"
        />

        <template v-for="(item, i) in activeMenu" :key="i">
          <!-- Expandable Accordion Group -->
          <div v-if="item.children" class="space-y-1">
            <UiTooltip :text="sidebarCollapsed ? item.title : ''" position="right" class="w-full">
              <button
                type="button"
                class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition cursor-pointer"
                :class="[
                  isGroupActive(item) ? 'bg-slate-800 text-white ring-1 ring-teal-500/20' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white',
                  sidebarCollapsed ? 'justify-center' : '',
                ]"
                @click="toggleGroup(item.title)"
              >
                <UiIcon
                  :name="item.icon"
                  size="20"
                  class="shrink-0"
                  :color="isGroupActive(item) ? 'text-teal-400' : 'text-slate-400'"
                />
                <span v-if="!sidebarCollapsed" class="flex-1 truncate text-left">{{ item.title }}</span>
                <UiIcon
                  v-if="!sidebarCollapsed"
                  :name="openGroups[item.title] ? 'mdi-chevron-up' : 'mdi-chevron-down'"
                  size="16"
                  class="text-slate-500 transition-transform"
                />
              </button>
            </UiTooltip>

            <Transition
              enter-active-class="transition duration-150 ease-out"
              enter-from-class="opacity-0 -translate-y-1"
              enter-to-class="opacity-100 translate-y-0"
              leave-active-class="transition duration-100 ease-in"
              leave-from-class="opacity-100 translate-y-0"
              leave-to-class="opacity-0 -translate-y-1"
            >
              <div
                v-if="openGroups[item.title] && !sidebarCollapsed"
                class="ml-4 space-y-1 border-l border-slate-700/80 pl-3"
              >
                <NuxtLink
                  v-for="(subItem, subI) in item.children"
                  :key="subI"
                  :to="subItem.to"
                  class="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition"
                  :class="isActive(subItem.to)
                    ? 'bg-teal-600 text-white shadow-sm shadow-teal-950/40'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'"
                  @click="mobileOpen = false"
                >
                  <UiIcon :name="subItem.icon" size="16" class="shrink-0" />
                  <span class="truncate">{{ subItem.title }}</span>
                </NuxtLink>
              </div>
            </Transition>
          </div>

          <!-- Single Nav Link -->
          <UiTooltip v-else :text="sidebarCollapsed ? item.title : ''" position="right" class="w-full">
            <NuxtLink
              :to="item.to"
              class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition"
              :class="[
                isActive(item.to)
                  ? 'bg-teal-600 text-white shadow-sm shadow-teal-950/40'
                  : 'text-slate-300 hover:bg-slate-800/60 hover:text-white',
                sidebarCollapsed ? 'justify-center' : '',
              ]"
              @click="mobileOpen = false"
            >
              <UiIcon :name="item.icon" size="20" class="shrink-0" />
              <span v-if="!sidebarCollapsed" class="truncate">{{ item.title }}</span>
            </NuxtLink>
          </UiTooltip>

          <!-- Interactive Laos Provincial Hierarchy Tree right after Ministry for super_admin -->
          <UiRuralSidebarNav
            v-if="role === 'super_admin' && item.to === '/ministry'"
            :collapsed="sidebarCollapsed"
            @expand="sidebarCollapsed = false"
            @navigate="mobileOpen = false"
          />
        </template>
      </nav>

      <!-- Sidebar User Footer -->
      <div class="border-t border-slate-800/90 p-3">
        <div
          class="flex items-center gap-3 rounded-xl bg-slate-800/70 p-2.5"
          :class="sidebarCollapsed ? 'justify-center' : ''"
        >
          <img
            :src="profile || '/logo.png'"
            alt="user"
            class="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-teal-500/40"
          >
          <div v-if="!sidebarCollapsed" class="min-w-0 flex-1">
            <p class="truncate text-xs font-semibold text-white">{{ name || 'Admin' }}</p>
            <p class="truncate text-[11px] text-slate-400">{{ roleBadge.lao }}</p>
          </div>
          <button
            v-if="!sidebarCollapsed"
            type="button"
            class="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/15 hover:text-red-400 transition cursor-pointer"
            title="ອອກຈາກລະບົບ"
            @click="dialog = true"
          >
            <UiIcon name="mdi-logout" size="18" />
          </button>
        </div>
      </div>
    </aside>

    <!-- Main Workspace Column -->
    <div class="flex min-w-0 flex-1 flex-col">
      <!-- Sticky Top Institutional Header -->
      <header class="no-print sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6">
        <button
          type="button"
          class="tw-btn-icon text-slate-600 lg:hidden"
          @click="mobileOpen = !mobileOpen"
        >
          <UiIcon name="mdi-menu" size="22" />
        </button>

        <div class="flex min-w-0 flex-1 items-center gap-2.5">
          <UiLaoFlag :width="22" :height="15" class="hidden sm:inline-block" />
          <div class="min-w-0">
            <h1 class="truncate text-sm font-bold text-slate-900 sm:text-base">
              <template v-if="role === 'super_admin'">
                ລະບົບຄຸ້ມຄອງສະຖິຕິກົງຈັກການຈັດຕັ້ງລັດຖະບານແຫ່ງ ສປປລາວ
              </template>
              <template v-else>
                {{ provinceTitle }} {{ title }}
              </template>
            </h1>
            <p class="hidden truncate text-[11px] text-slate-400 md:block">
              Laos PDR Government Organizational Structure &amp; Statistics Platform
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2 sm:gap-3">
          <span
            class="hidden items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset sm:inline-flex"
            :class="roleBadge.cls"
          >
            {{ roleBadge.label }}
          </span>

          <!-- Notification Center Dropdown -->
          <div class="relative">
            <button
              type="button"
              class="tw-btn-icon relative text-slate-600 hover:bg-slate-100"
              title="ການແຈ້ງເຕືອນ"
              @click="notifOpen = !notifOpen"
            >
              <UiIcon name="mdi-bell-outline" size="20" />
              <span class="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-teal-500 ring-2 ring-white" />
            </button>

            <Transition
              enter-active-class="transition duration-150 ease-out"
              enter-from-class="scale-95 opacity-0"
              enter-to-class="scale-100 opacity-100"
              leave-active-class="transition duration-100 ease-in"
              leave-from-class="scale-100 opacity-100"
              leave-to-class="scale-95 opacity-0"
            >
              <div
                v-if="notifOpen"
                class="absolute right-0 mt-2 w-80 origin-top-right overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl z-40"
              >
                <div class="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <span class="text-xs font-bold text-slate-800">ການແຈ້ງເຕືອນລະບົບ</span>
                  <span class="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700">
                    {{ notifications.length }}
                  </span>
                </div>
                <div class="divide-y divide-slate-100">
                  <div v-for="n in notifications" :key="n.id" class="flex items-start gap-3 p-3.5 hover:bg-slate-50 transition">
                    <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl" :class="n.color">
                      <UiIcon :name="n.icon" size="18" />
                    </div>
                    <div class="min-w-0 flex-1">
                      <p class="text-xs font-semibold text-slate-800">{{ n.title }}</p>
                      <p class="mt-0.5 text-[11px] text-slate-500">{{ n.desc }}</p>
                      <p class="mt-1 text-[10px] text-slate-400">{{ n.time }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Transition>
          </div>

          <div class="hidden h-5 w-px bg-slate-200 sm:block" />

          <!-- User Profile Chip -->
          <div class="flex items-center gap-2.5">
            <div class="relative">
              <img
                :src="profile || '/logo.png'"
                alt="user"
                class="h-8 w-8 rounded-full border border-slate-200 object-cover"
              >
              <span class="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <div class="hidden text-left md:block">
              <p class="text-xs font-semibold leading-tight text-slate-800">{{ name }}</p>
              <p class="text-[11px] leading-tight text-slate-400">{{ roleBadge.lao }}</p>
            </div>
          </div>

          <UiTooltip text="ອອກຈາກລະບົບ" position="bottom">
            <button
              type="button"
              class="tw-btn-icon text-red-500 hover:bg-red-50 hover:text-red-600"
              @click="dialog = true"
            >
              <UiIcon name="mdi-logout" size="20" />
            </button>
          </UiTooltip>
        </div>
      </header>

      <!-- Main Page Content -->
      <main class="flex-1 p-4 sm:p-6 lg:p-8" @click="notifOpen = false">
        <div class="mx-auto w-full max-w-[1600px]">
          <UiBreadcrumb v-if="route.path !== '/' && !hasCustomFlowBar" class="mb-5" />
          <slot />
        </div>
      </main>

      <!-- Institutional Footer -->
      <footer class="no-print flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-white/70 px-6 py-3 text-xs text-slate-500">
        <span class="flex items-center gap-2">
          <UiLaoFlag :width="16" :height="11" />
          <span>&copy; {{ new Date().getFullYear() }} ກະຊວງພາຍໃນ — ລະບົບຄຸ້ມຄອງສະຖິຕິກົງຈັກການຈັດຕັ້ງລັດ</span>
        </span>
        <span class="font-medium text-slate-400">v{{ VERSION }}</span>
      </footer>
    </div>

    <!-- Logout Confirmation Modal -->
    <UiModal v-model="dialog" max-width="420px">
      <div class="p-6 text-center">
        <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-8 ring-red-50/50">
          <UiIcon name="mdi-logout" size="28" />
        </div>
        <h3 class="text-lg font-bold text-slate-900">
          ອອກຈາກລະບົບ
        </h3>
        <p class="mt-2 text-sm text-slate-500">
          ທ່ານຕ້ອງການອອກຈາກລະບົບບໍ່?
        </p>
        <div class="mt-6 flex items-center justify-center gap-3">
          <button type="button" class="tw-btn-ghost flex-1 border border-slate-200" @click="dialog = false">
            ຍົກເລີກ
          </button>
          <button type="button" class="tw-btn-danger flex-1" @click="confirmLogout">
            ອອກຈາກລະບົບ
          </button>
        </div>
      </div>
    </UiModal>
  </div>
</template>
