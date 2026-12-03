<script setup lang="ts">
import type { NavSection } from '~/types'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const { formatDate } = useDateFormat()

const VERSION = '2.0.0'
const dialog = ref(false)
const sidebarCollapsed = ref(false)
const mobileOpen = ref(false)
const notifOpen = ref(false)
const searchOpen = ref(false)

const name = useCookie<string | null>('name')
const id = useCookie<string | null>('userId')
const provinceTitle = useCookie<string | null>('province_title')
const profile = useCookie<string | null>('profile')
const role = useCookie<string | null>('role')
const title = useCookie<string | null>('title')
const pid = useCookie<string | null>('pid')

const ruralSections: NavSection[] = [
  {
 section: 'ຈັດການກົງຈັກທ້ອງຖີ່ນ',
 items: [
      { icon: 'mdi-home-city-outline', title: 'ກົງຈັກທ້ອງຖີ່ນ', component: 'rural-nav' },
      { icon: 'mdi-sitemap-outline', title: 'ແຜນຜັງກົງຈັກ (Org Chart)', to: '/orgchart' },
 ],
  },
  {
 section: 'ບຸກຄະລາກອນ & ຜູ້ດູແລ',
 items: [
      { icon: 'mdi-account-switch-outline', title: 'ພະນັກງານຂັ້ນທ້ອງຖີ່ນ', to: '/employee/rural' },
      { icon: 'mdi-account-cog-outline', title: 'ຈັດການ admin', to: '/rural/admin' },
      { icon: 'mdi-account-group-outline', title: 'ຈັດການສະມາຊິກ', to: '/rural/member' },
 ],
  },
  {
 section: 'ລາຍງານ',
 items: [
      { icon: 'mdi-home-city-outline', title: 'ລາຍງານເມືອງ', to: '/reports/rural/sector' },
      { icon: 'mdi-chart-box-outline', title: 'ລາຍງານຂະແໜງ', to: '/reports/rural' },
 ],
  },
]

const ministrySections = computed<NavSection[]>(() => [
  {
 section: 'ຈັດການກົງຈັກກະຊວງ',
 items: [
      {
 icon: 'mdi-database-edit-outline',
 title: 'ຈັດການຂໍ້ມູນ',
 to: `/ministry/department/${id.value}`,
 activePrefix: '/ministry/department',
      },
      { icon: 'mdi-sitemap-outline', title: 'ແຜນຜັງກົງຈັກ (Org Chart)', to: '/orgchart' },
 ],
  },
  {
 section: 'ບຸກຄະລາກອນ & ຜູ້ດູແລ',
 items: [
      { icon: 'mdi-account-switch-outline', title: 'ພະນັກງານຂັ້ນສູນກາງ', to: '/employee/central' },
      { icon: 'mdi-account-cog-outline', title: 'ຈັດການ admin', to: '/ministry/admin' },
      { icon: 'mdi-account-group-outline', title: 'ຈັດການສະມາຊິກ', to: '/ministry/member' },
 ],
  },
  {
 section: 'ລາຍງານ',
 items: [
      { icon: 'mdi-file-chart-outline', title: 'ລາຍງານ', to: '/reports/ministry' },
 ],
  },
])

const superAdminSections: NavSection[] = [
  {
 section: 'ພາບລວມ',
 items: [
      { icon: 'mdi-view-dashboard-outline', title: 'ໜ້າຫຼັກ', to: '/' },
      { icon: 'mdi-sitemap-outline', title: 'ແຜນຜັງກົງຈັກ (Org Chart)', to: '/orgchart' },
 ],
  },
  {
 section: 'ກົມຈັດຕັ້ງຂັ້ນສູນກາງ',
 items: [
      { icon: 'mdi-bank-outline', title: 'ກະຊວງ', to: '/ministry' },
      { icon: 'mdi-domain', title: 'ອົງການທຽບເທົ່າກະຊວງ', to: '/ministry/equivalent' },
 ],
  },
  {
 section: 'ກົມຈັດຕັ້ງຂັ້ນທ້ອງຖີ່ນ',
 items: [
      { icon: 'mdi-map-marker-radius-outline', title: 'ຂໍ້ມູນແຂວງ', to: '/rural' },
      { icon: 'mdi-file-tree-outline', title: 'ຂໍ້ມູນຂະແໜງ', to: '/rural/sector' },
      { icon: 'mdi-city-variant-outline', title: 'ຂໍ້ມູນເມືອງ', to: '/rural/city' },
 ],
  },
  {
 section: 'ຈັດການພະນັກງານ',
 items: [
      { icon: 'mdi-bank-outline', title: 'ພະນັກງານຂັ້ນສູນກາງ', to: '/employee/central' },
      { icon: 'mdi-home-city-outline', title: 'ພະນັກງານຂັ້ນທ້ອງຖີ່ນ', to: '/employee/rural' },
 ],
  },
  {
 section: 'ລາຍງານ ແລະ ສະຖິຕິ',
 items: [
      { icon: 'mdi-chart-bar', title: 'ລາຍງານຂັ້ນສູນກາງ', to: '/reports/allMinistry' },
      { icon: 'mdi-chart-donut', title: 'ລາຍງານທ້ອງຖີ່ນຂັ້ນແຂວງ', to: '/reports/allRural' },
      { icon: 'mdi-chart-pie-outline', title: 'ລາຍງານທ້ອງຖີ່ນຂັ້ນເມືອງ', to: '/reports/allSystem' },
 ],
  },
  {
 section: 'ຈັດການຂໍ້ມູນພື້ນຖານ',
 items: [
      { icon: 'mdi-bank-outline', title: 'ຈັດການຂໍ້ມູນກະຊວງ', to: '/master-data/ministry' },
      { icon: 'mdi-map-marker-radius-outline', title: 'ຈັດການຂໍ້ມູນແຂວງ', to: '/master-data/rural' },
      { icon: 'mdi-shield-account-outline', title: 'ຈັດການຂໍ້ມູນສິດ', to: '/master-data/role' },
 ],
  },
  {
 section: 'ສິດທິການໃຊ້ລະບົບ',
 items: [
      { icon: 'mdi-shield-crown-outline', title: 'ຂໍ້ມູນ super admin', to: '/users/super-admin' },
      { icon: 'mdi-account-tie-outline', title: 'admin ສູນກາງ', to: '/users/ministry-admin' },
      { icon: 'mdi-account-box-outline', title: 'admin ທ້ອງຖີ່ນ', to: '/users/rural-admin' },
 ],
  },
]

const activeMenuSections = computed<NavSection[]>(() => {
 if (role.value === 'super_admin') return superAdminSections
 if (role.value === 'rural_admin') return ruralSections
 if (role.value === 'ministry_admin') return ministrySections.value
 return []
})

const flatMenuPages = computed(() => {
  const pages: { title: string; to: string; icon: string; section?: string }[] = []
  for (const group of activeMenuSections.value) {
    for (const item of group.items) {
      if (item.to) {
        pages.push({
          title: item.title,
          to: item.to,
          icon: item.icon,
          section: group.section,
        })
      }
    }
  }
  return pages
})

const roleBadge = computed(() => {
 if (role.value === 'super_admin') return { label: 'Super Admin', lao: 'ຜູ້ດູແລລະບົບສູງສຸດ', cls: 'bg-primary/10 text-primary-dark ring-primary/20' }
 if (role.value === 'ministry_admin') return { label: 'Ministry Admin', lao: 'ຜູ້ດູແລຂັ້ນກະຊວງ', cls: 'bg-primary/10 text-primary-dark ring-primary/20' }
 if (role.value === 'rural_admin') return { label: 'Rural Admin', lao: 'ຜູ້ດູແລຂັ້ນແຂວງ', cls: 'bg-primary/10 text-primary-dark ring-primary/20' }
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

function isActive(to?: string, activePrefix?: string) {
 const target = activePrefix || to
 if (!target) return false
 if (target === '/') return route.path === '/'
 if (target === '/ministry') {
 return route.path === '/ministry'
      || (route.path.startsWith('/ministry/') && !route.path.startsWith('/ministry/equivalent'))
  }
 if (target === '/rural') {
 return route.path === '/rural'
      || (route.path.startsWith('/rural/') && !route.path.startsWith('/rural/sector') && !route.path.startsWith('/rural/city'))
  }
 return route.path === target || route.path.startsWith(`${target}/`)
}

watch(
  () => route.path,
  () => {
 notifOpen.value = false
  },
)

function confirmLogout() {
 authStore.clearSessionCookies()
 dialog.value = false
 router.push('/login')
}
</script>

<template>
  <div class="flex min-h-screen bg-[#F8FAFC] text-slate-800">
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
          <div class="flex h-10 w-10 shrink-0 items-center justify-center bg-white/10 p-1 ring-1 ring-primary/40">
            <img
 :src="role === 'super_admin' ? '/logo.png' : (profile || '/logo.png')"
 alt="Lao PDR Emblem"
 class="h-full w-full object-cover"
            >
          </div>
          <div v-if="!sidebarCollapsed" class="min-w-0">
            <div class="flex items-center gap-1.5">
              <UiLaoFlag :width="16" :height="11" />
              <p class="truncate text-xs font-bold tracking-wider text-white">
 LAO PDR ADMIN
              </p>
            </div>
            <p class="mt-0.5 truncate text-[11px] text-primary-light">
              ກົງຈັກການຈັດຕັ້ງລັດ
            </p>
          </div>
        </NuxtLink>

        <button
 type="button"
 class="hidden h-8 w-8 shrink-0 items-center justify-center text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer lg:inline-flex"
 :title="sidebarCollapsed ? 'ຂະຫຍາຍເມນູ' : 'ຫຍໍ້ເມນູ'"
 @click="sidebarCollapsed = !sidebarCollapsed"
        >
          <UiIcon :name="sidebarCollapsed ? 'mdi-chevron-right' : 'mdi-chevron-left'" size="20" />
        </button>
      </div>

      <!-- Navigation Menu -->
      <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        <div
 v-for="(group, groupIdx) in activeMenuSections"
 :key="group.section || groupIdx"
 class="space-y-1.5"
        >
          <p
 v-if="group.section && !sidebarCollapsed"
 class="px-3 pt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400/80"
          >
            {{ group.section }}
          </p>
          <div
 v-else-if="sidebarCollapsed && groupIdx > 0"
 class="mx-2 my-2 border-t border-slate-800/80"
          />

          <template v-for="(item, i) in group.items" :key="i">
            <!-- Interactive Laos Provincial Hierarchy Tree -->
            <UiRuralSidebarNav
 v-if="item.component === 'rural-nav'"
 :collapsed="sidebarCollapsed"
 @expand="sidebarCollapsed = false"
 @navigate="mobileOpen = false"
            />

            <!-- Single Nav Link -->
            <UiTooltip v-else :text="sidebarCollapsed ? item.title : ''" position="right" class="w-full">
              <NuxtLink
 :to="item.to"
 class="flex w-full items-center gap-3 px-3 py-2 text-sm font-medium transition"
 :class="[
 isActive(item.to, item.activePrefix)
                    ? 'bg-primary text-white shadow-sm shadow-primary-dark/40'
 : 'text-slate-300 hover:bg-slate-800/70 hover:text-white',
 sidebarCollapsed ? 'justify-center' : '',
 ]"
 @click="mobileOpen = false"
              >
                <UiIcon :name="item.icon" size="19" class="shrink-0" />
                <span v-if="!sidebarCollapsed" class="truncate">{{ item.title }}</span>
              </NuxtLink>
            </UiTooltip>
          </template>
        </div>
      </nav>

      <!-- Sidebar User Footer -->
      <div class="border-t border-slate-800/90 p-3">
        <div
 class="flex items-center gap-3 bg-slate-800/70 p-2.5"
 :class="sidebarCollapsed ? 'justify-center' : ''"
        >
          <img
 :src="profile || '/logo.png'"
 alt="user"
 class="h-9 w-9 shrink-0 object-cover ring-2 ring-teal-500/40"
          >
          <div v-if="!sidebarCollapsed" class="min-w-0 flex-1">
            <p class="truncate text-xs font-semibold text-white">{{ name || 'Admin' }}</p>
            <p class="truncate text-[11px] text-slate-400">{{ roleBadge.lao }}</p>
          </div>
          <button
 v-if="!sidebarCollapsed"
 type="button"
 class="p-1.5 text-slate-400 hover:bg-red-500/15 hover:text-red-400 transition cursor-pointer"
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
          <button
            type="button"
            class="hidden items-center gap-2 border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 transition hover:border-primary/40 hover:bg-white hover:text-slate-800 cursor-pointer md:inline-flex"
            @click="searchOpen = true"
          >
            <UiIcon name="mdi-magnify" size="15" class="text-slate-400" />
            <span>ຄົ້ນຫາດ່ວນ...</span>
            <kbd class="border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">Ctrl+K</kbd>
          </button>

          <button
            type="button"
            class="tw-btn-icon text-slate-600 hover:bg-slate-100 md:hidden"
            title="ຄົ້ນຫາດ່ວນ (Ctrl+K)"
            @click="searchOpen = true"
          >
            <UiIcon name="mdi-magnify" size="20" />
          </button>

          <span
 class="hidden items-center px-2.5 py-1 text-xs font-semibold ring-1 ring-inset sm:inline-flex"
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
              <span class="absolute top-1.5 right-1.5 h-2 w-2 bg-teal-500 ring-2 ring-white" />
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
 class="absolute right-0 mt-2 w-80 origin-top-right overflow-hidden border border-slate-200 bg-white shadow-xl z-40"
              >
                <div class="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <span class="text-xs font-bold text-slate-800">ການແຈ້ງເຕືອນລະບົບ</span>
                  <span class="bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700">
                    {{ notifications.length }}
                  </span>
                </div>
                <div class="divide-y divide-slate-100">
                  <div v-for="n in notifications" :key="n.id" class="flex items-start gap-3 p-3.5 hover:bg-slate-50 transition">
                    <div class="flex h-8 w-8 shrink-0 items-center justify-center" :class="n.color">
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
 class="h-8 w-8 border border-slate-200 object-cover"
              >
              <span class="absolute right-0 bottom-0 h-2.5 w-2.5 bg-emerald-500 ring-2 ring-white" />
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
        <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center bg-red-50 text-red-600 ring-8 ring-red-50/50">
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
    <!-- Global Quick Search (Ctrl+K) -->
    <UiGlobalSearch v-model="searchOpen" :pages="flatMenuPages" />
  </div>
</template>
