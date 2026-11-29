<script setup lang="ts">
type StepKey = 'province' | 'department' | 'sector' | 'city' | 'cityOffice' | 'cityUnit'

const props = defineProps<{
  active: StepKey
}>()

const router = useRouter()
const role = useCookie<string | null>('role')
const userId = useCookie<string | null>('userId')
const cookiePid = useCookie<string | null>('pid')
const { selectedProvince, selectedDepartment, selectedOffice } = useRuralNav()

const homeTarget = computed(() => {
  if (role.value === 'rural_admin' && userId.value) {
    return `/rural/department/departmentType/data?id=${userId.value}&pid=${cookiePid.value || ''}`
  }
  return '/'
})

const provinceId = computed(() => selectedProvince.value?.id ?? (role.value === 'rural_admin' ? cookiePid.value : null))
const provincePid = computed(() => selectedProvince.value?.pid ?? selectedProvince.value?.id ?? cookiePid.value)
const deptId = computed(() => selectedDepartment.value?.id ?? (role.value === 'rural_admin' ? userId.value : null))
const deptPid = computed(() => selectedDepartment.value?.pid ?? provincePid.value)

const steps = computed(() => {
  const list: Array<{ key: StepKey; label: string; sub?: string; icon: string; to?: string }> = []

  if (role.value === 'super_admin') {
    list.push({
      key: 'province',
      label: '1. ແຂວງ',
      sub: selectedProvince.value?.province_title,
      icon: 'mdi-map-marker-radius-outline',
      to: '/rural',
    })
  }

  if (provinceId.value && role.value === 'super_admin') {
    list.push({
      key: 'department',
      label: '2. ພະແນກແຂວງ',
      sub: selectedDepartment.value?.title,
      icon: 'mdi-domain',
      to: `/rural/department/${provinceId.value}`,
    })
  }
  else if (role.value === 'rural_admin' && deptId.value) {
    list.push({
      key: 'department',
      label: 'ພະແນກ',
      icon: 'mdi-domain',
      to: `/rural/department/departmentType/data?id=${deptId.value}&pid=${deptPid.value || ''}`,
    })
  }

  if (provinceId.value) {
    list.push({
      key: 'city',
      label: 'ເມືອງ',
      icon: 'mdi-city-variant-outline',
      to: `/rural/city/data?id=${provinceId.value}&pid=${provincePid.value || ''}`,
    })
  }

  if (deptId.value) {
    list.push({
      key: 'sector',
      label: 'ຂະແໜງ',
      icon: 'mdi-file-tree-outline',
      to: `/rural/sector/${deptId.value}`,
    })
    list.push({
      key: 'cityOffice',
      label: 'ຫ້ອງການເມືອງ',
      sub: selectedOffice.value?.title,
      icon: 'mdi-office-building-marker-outline',
      to: `/rural/cityOffice/data?id=${deptId.value}&pid=${deptPid.value || ''}`,
    })
  }

  if (selectedOffice.value?.id) {
    list.push({
      key: 'cityUnit',
      label: 'ໜ່ວຍງານ',
      icon: 'mdi-lan',
      to: `/rural/cityUnit/${selectedOffice.value.id}`,
    })
  }

  return list
})
</script>

<template>
  <div
    v-if="steps.length > 0"
    class="no-print mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-2xs"
  >
    <nav aria-label="Rural Navigation" class="flex flex-wrap items-center gap-1.5">
      <NuxtLink
        :to="homeTarget"
        class="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-teal-50 hover:text-teal-700"
      >
        <UiIcon name="mdi-home-outline" size="15" class="text-teal-600" />
        <span>ໜ້າຫຼັກ</span>
      </NuxtLink>

      <template v-for="step in steps" :key="step.key">
        <UiIcon name="mdi-chevron-right" size="15" class="text-slate-300" />
        <NuxtLink
          :to="step.to || '/rural'"
          class="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition"
          :class="props.active === step.key
            ? 'bg-gradient-to-r from-[#0F766E] to-[#0D9488] text-white shadow-xs'
            : 'bg-slate-50 text-slate-600 hover:bg-teal-50 hover:text-teal-700'"
        >
          <UiIcon :name="step.icon" size="15" />
          <span>{{ step.label }}</span>
          <span
            v-if="step.sub"
            class="hidden max-w-[130px] truncate rounded-md px-1.5 py-0.5 text-[10px] sm:inline-block"
            :class="props.active === step.key ? 'bg-white/20 text-white' : 'bg-white text-slate-500'"
          >
            {{ step.sub }}
          </span>
        </NuxtLink>
      </template>
    </nav>

    <button
      type="button"
      class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 cursor-pointer"
      @click="router.back()"
    >
      <UiIcon name="mdi-arrow-left" size="14" />
      <span>ກັບຄືນ</span>
    </button>
  </div>
</template>
