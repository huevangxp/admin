<script setup lang="ts">
const props = defineProps<{
  collapsed: boolean
}>()

const emit = defineEmits<{
  (e: 'expand'): void
  (e: 'navigate'): void
}>()

const route = useRoute()
const router = useRouter()
const role = useCookie<string | null>('role')
const userId = useCookie<string | null>('userId')
const pid = useCookie<string | null>('pid')

const {
  provinces,
  departments,
  loadingProvinces,
  loadingDepartments,
  selectedProvince,
  selectedDepartment,
  selectedOffice,
  loadProvinces,
  selectProvince,
  selectDepartment,
} = useRuralNav()

const isRuralRoute = computed(() => route.path.startsWith('/rural'))
const open = ref(isRuralRoute.value)

watch(isRuralRoute, (active) => {
  if (active) open.value = true
})

onMounted(() => {
  if (role.value === 'super_admin') {
    loadProvinces()
  }
})

function toggleOpen() {
  if (props.collapsed) {
    emit('expand')
    open.value = true
    return
  }
  open.value = !open.value
  if (open.value && role.value === 'super_admin' && provinces.value.length === 0) {
    loadProvinces()
  }
}

async function onProvinceChange(event: Event) {
  const val = (event.target as HTMLSelectElement).value
  if (!val) {
    await selectProvince(null)
    return
  }
  const found = provinces.value.find(p => String(p.id) === val)
  if (found) {
    await selectProvince(found)
    router.push(`/rural/department/${found.id}`)
    emit('navigate')
  }
}

function onDepartmentChange(event: Event) {
  const val = (event.target as HTMLSelectElement).value
  if (!val) {
    selectDepartment(null)
    return
  }
  const found = departments.value.find(d => String(d.id) === val)
  if (found) {
    selectDepartment(found)
    const targetPid = found.pid ?? selectedProvince.value?.pid ?? selectedProvince.value?.id ?? ''
    router.push(`/rural/department/departmentType/data?id=${found.id}&pid=${targetPid}`)
    emit('navigate')
  }
}

function go(to: string) {
  router.push(to)
  emit('navigate')
}

function isRouteMatch(prefix: string) {
  return route.path === prefix || route.path.startsWith(`${prefix}/`)
}

const activeProvinceId = computed(() => selectedProvince.value?.id ?? '')
const activeProvincePid = computed(() => selectedProvince.value?.pid ?? selectedProvince.value?.id ?? '')
const activeDeptId = computed(() => selectedDepartment.value?.id ?? '')
const activeDeptPid = computed(() => selectedDepartment.value?.pid ?? activeProvincePid.value)
</script>

<template>
  <!-- SUPER ADMIN: Interactive Laos Province -> Department -> City -> Office Tree -->
  <div v-if="role === 'super_admin'" class="space-y-1">
    <UiTooltip :text="collapsed ? 'ກົມຈັດຕັ້ງຂັ້ນທ້ອງຖີ່ນ (ແຂວງ → ເມືອງ)' : ''" position="right" class="w-full">
      <button
        type="button"
        class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition cursor-pointer"
        :class="[
          isRuralRoute ? 'bg-slate-800 text-white ring-1 ring-teal-500/30' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white',
          collapsed ? 'justify-center' : '',
        ]"
        @click="toggleOpen"
      >
        <UiIcon
          name="mdi-home-city-outline"
          size="20"
          class="shrink-0"
          :color="isRuralRoute ? 'text-teal-400' : 'text-slate-400'"
        />
        <span v-if="!collapsed" class="flex-1 truncate text-left">ກົມຈັດຕັ້ງຂັ້ນທ້ອງຖີ່ນ</span>
        <UiIcon
          v-if="!collapsed"
          :name="open ? 'mdi-chevron-up' : 'mdi-chevron-down'"
          size="16"
          class="text-slate-500"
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
        v-if="open && !collapsed"
        class="ml-3 space-y-2 border-l border-teal-500/30 pl-3 pt-1 pb-1"
      >
        <!-- Step 1: All Provinces -->
        <NuxtLink
          to="/rural"
          class="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium transition"
          :class="route.path === '/rural'
            ? 'bg-teal-600 text-white shadow-xs'
            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'"
          @click="emit('navigate')"
        >
          <UiIcon name="mdi-map-marker-radius-outline" size="16" class="shrink-0" />
          <span class="truncate">ລວມແຂວງທັງໝົດ ({{ provinces.length }})</span>
        </NuxtLink>

        <!-- Quick Province Selector -->
        <div class="rounded-xl bg-slate-800/70 p-2.5 space-y-2 ring-1 ring-slate-700/70">
          <label class="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-teal-400">
            <UiIcon name="mdi-map-outline" size="13" />
            <span>1. ເລືອກແຂວງ (Province)</span>
          </label>
          <select
            :value="String(activeProvinceId)"
            class="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
            :disabled="loadingProvinces"
            @change="onProvinceChange"
          >
            <option value="">-- ເລືອກແຂວງ --</option>
            <option v-for="p in provinces" :key="p.id" :value="String(p.id)">
              {{ p.province_title }}
            </option>
          </select>

          <!-- Province-level Quick Actions -->
          <div v-if="selectedProvince" class="space-y-1 pt-1">
            <button
              type="button"
              class="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer"
              :class="isRouteMatch('/rural/department') && !route.path.includes('departmentType')
                ? 'bg-teal-600 text-white'
                : 'text-slate-300 hover:bg-slate-700/70 hover:text-white'"
              @click="go(`/rural/department/${selectedProvince.id}`)"
            >
              <UiIcon name="mdi-domain" size="15" class="shrink-0" />
              <span class="truncate">ພະແນກແຂວງ ({{ departments.length }})</span>
            </button>

            <button
              type="button"
              class="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer"
              :class="isRouteMatch('/rural/city') && !isRouteMatch('/rural/cityOffice') && !isRouteMatch('/rural/cityUnit')
                ? 'bg-teal-600 text-white'
                : 'text-slate-300 hover:bg-slate-700/70 hover:text-white'"
              @click="go(`/rural/city/data?id=${selectedProvince.id}&pid=${activeProvincePid}`)"
            >
              <UiIcon name="mdi-city-variant-outline" size="15" class="shrink-0" />
              <span class="truncate">ຈັດການເມືອງ (Districts)</span>
            </button>
          </div>
        </div>

        <!-- Step 2: Department Selector & Drill-down -->
        <div
          v-if="selectedProvince"
          class="rounded-xl bg-slate-800/70 p-2.5 space-y-2 ring-1 ring-slate-700/70"
        >
          <label class="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-sky-400">
            <UiIcon name="mdi-office-building-outline" size="13" />
            <span>2. ເລືອກພະແນກ (Department)</span>
          </label>
          <select
            :value="String(activeDeptId)"
            class="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 focus:border-teal-500 focus:outline-none"
            :disabled="loadingDepartments"
            @change="onDepartmentChange"
          >
            <option value="">-- ເລືອກພະແນກ --</option>
            <option v-for="d in departments" :key="d.id" :value="String(d.id)">
              {{ d.title }}
            </option>
          </select>

          <div v-if="selectedDepartment" class="space-y-1 pt-1">
            <button
              type="button"
              class="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer"
              :class="isRouteMatch('/rural/sector')
                ? 'bg-teal-600 text-white'
                : 'text-slate-300 hover:bg-slate-700/70 hover:text-white'"
              @click="go(`/rural/sector/${selectedDepartment.id}`)"
            >
              <UiIcon name="mdi-file-tree-outline" size="15" class="shrink-0" />
              <span class="truncate">ຂະແໜງ (Sectors)</span>
            </button>

            <button
              type="button"
              class="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer"
              :class="isRouteMatch('/rural/cityOffice')
                ? 'bg-teal-600 text-white'
                : 'text-slate-300 hover:bg-slate-700/70 hover:text-white'"
              @click="go(`/rural/cityOffice/data?id=${selectedDepartment.id}&pid=${activeDeptPid}`)"
            >
              <UiIcon name="mdi-office-building-marker-outline" size="15" class="shrink-0" />
              <span class="truncate">ຫ້ອງການເມືອງ (City Offices)</span>
            </button>

            <button
              v-if="selectedOffice"
              type="button"
              class="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer"
              :class="isRouteMatch('/rural/cityUnit')
                ? 'bg-teal-600 text-white'
                : 'text-slate-300 hover:bg-slate-700/70 hover:text-white'"
              @click="go(`/rural/cityUnit/${selectedOffice.id}`)"
            >
              <UiIcon name="mdi-lan" size="15" class="shrink-0" />
              <span class="truncate">ໜ່ວຍງານ: {{ selectedOffice.title }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>

  <!-- RURAL ADMIN: Direct 1-Click Local Management Links -->
  <div v-else-if="role === 'rural_admin'" class="space-y-1">
    <p
      v-if="!collapsed"
      class="px-3 pt-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-teal-400"
    >
      ຈັດການກົງຈັກທ້ອງຖີ່ນ
    </p>

    <UiTooltip :text="collapsed ? 'ພາບລວມພະແນກ' : ''" position="right" class="w-full">
      <button
        type="button"
        class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition cursor-pointer"
        :class="[
          route.path.includes('/rural/department/departmentType')
            ? 'bg-teal-600 text-white shadow-sm'
            : 'text-slate-300 hover:bg-slate-800/70 hover:text-white',
          collapsed ? 'justify-center' : '',
        ]"
        @click="go(`/rural/department/departmentType/data?id=${userId}&pid=${pid}`)"
      >
        <UiIcon name="mdi-domain" size="20" class="shrink-0" />
        <span v-if="!collapsed" class="truncate">ພາບລວມພະແນກ</span>
      </button>
    </UiTooltip>

    <UiTooltip :text="collapsed ? 'ຈັດການຂະແໜງ' : ''" position="right" class="w-full">
      <button
        type="button"
        class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition cursor-pointer"
        :class="[
          isRouteMatch('/rural/sector')
            ? 'bg-teal-600 text-white shadow-sm'
            : 'text-slate-300 hover:bg-slate-800/70 hover:text-white',
          collapsed ? 'justify-center' : '',
        ]"
        @click="go(`/rural/sector/${userId}`)"
      >
        <UiIcon name="mdi-file-tree-outline" size="20" class="shrink-0" />
        <span v-if="!collapsed" class="truncate">ຈັດການຂະແໜງ</span>
      </button>
    </UiTooltip>

    <UiTooltip :text="collapsed ? 'ຈັດການຫ້ອງການເມືອງ' : ''" position="right" class="w-full">
      <button
        type="button"
        class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition cursor-pointer"
        :class="[
          isRouteMatch('/rural/cityOffice')
            ? 'bg-teal-600 text-white shadow-sm'
            : 'text-slate-300 hover:bg-slate-800/70 hover:text-white',
          collapsed ? 'justify-center' : '',
        ]"
        @click="go(`/rural/cityOffice/data?id=${userId}&pid=${pid}`)"
      >
        <UiIcon name="mdi-office-building-marker-outline" size="20" class="shrink-0" />
        <span v-if="!collapsed" class="truncate">ຫ້ອງການເມືອງ</span>
      </button>
    </UiTooltip>

    <UiTooltip :text="collapsed ? 'ຈັດການເມືອງ' : ''" position="right" class="w-full">
      <button
        type="button"
        class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition cursor-pointer"
        :class="[
          isRouteMatch('/rural/city') && !isRouteMatch('/rural/cityOffice') && !isRouteMatch('/rural/cityUnit')
            ? 'bg-teal-600 text-white shadow-sm'
            : 'text-slate-300 hover:bg-slate-800/70 hover:text-white',
          collapsed ? 'justify-center' : '',
        ]"
        @click="go(`/rural/city/data?id=${pid}&pid=${pid}`)"
      >
        <UiIcon name="mdi-city-variant-outline" size="20" class="shrink-0" />
        <span v-if="!collapsed" class="truncate">ຈັດການເມືອງ</span>
      </button>
    </UiTooltip>

    <div v-if="!collapsed" class="my-2 border-t border-slate-800" />
  </div>
</template>
