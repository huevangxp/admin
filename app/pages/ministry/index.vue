<script setup lang="ts">
import type { MinistryRecord, PaginatedResponse } from '~/types'

const api = useApi()
const router = useRouter()
const role = useCookie<string | null>('role')

const ministry = ref<MinistryRecord[]>([])
const ministry2 = ref<MinistryRecord[]>([])
const allDepartmentOga = ref<any[]>([])
const allEmployee = ref<any[]>([])
const loading = ref(true)
const search = ref('')
const empModal = ref(false)
const empEntityId = ref<string | number>('')
const empEntityTitle = ref('')

const canManage = computed(() => role.value === 'super_admin' || role.value === 'ministry_admin')

function openEmployees(data: MinistryRecord) {
  empEntityId.value = data.id
  empEntityTitle.value = data.ministry_title || ''
  empModal.value = true
}

const EQUIVALENT_TITLES = [
  'ທະນາຄານແຫ່ງສປປລາວ',
  'ອົງການກວດກາລັດຖະບານ',
  'ຫ້ອງວ່າການລັດຖະບານ',
]

function moveDepartment(id: string | number) {
  router.push(`/ministry/department/${id}`)
}

function getDeptCount(ministryId: string | number): number {
  return allDepartmentOga.value.filter(d => d.ministry_id == ministryId).length
}

function getEmployeeCount(ministryId: string | number): number {
  const deptIds = new Set(allDepartmentOga.value.filter(d => d.ministry_id == ministryId).map(d => d.id))
  return allEmployee.value.filter(
    e => deptIds.has(e.from_db_id) || (e.from_db_id == ministryId && e.table_name === 'ກະຊວງ'),
  ).length
}

const filteredMinistry = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return ministry.value
  return ministry.value.filter(m => String(m.ministry_title || '').toLowerCase().includes(q))
})

const filteredMinistry2 = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return ministry2.value
  return ministry2.value.filter(m => String(m.ministry_title || '').toLowerCase().includes(q))
})

async function getData() {
  loading.value = true
  try {
    const [ministryRes, deptRes, empRes] = await Promise.allSettled([
      api.get<PaginatedResponse<MinistryRecord>>('/ministryData'),
      api.get<any[]>('/departmentOga'),
      api.get<any[]>('/employee-report'),
    ])

    const data = ministryRes.status === 'fulfilled' ? (ministryRes.value?.rows ?? []) : []
    allDepartmentOga.value = deptRes.status === 'fulfilled' && Array.isArray(deptRes.value) ? deptRes.value : []
    allEmployee.value = empRes.status === 'fulfilled' && Array.isArray(empRes.value) ? empRes.value : []

    ministry.value = data.filter(item => !EQUIVALENT_TITLES.includes(item.ministry_title ?? ''))
    ministry2.value = data.filter(item => EQUIVALENT_TITLES.includes(item.ministry_title ?? ''))
  }
  catch (err) {
    console.error(err)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  getData()
})
</script>

<template>
  <div class="space-y-8">
    <UiPageHeader
      title="ກົມຈັດຕັ້ງຂັ້ນສູນກາງ"
      subtitle="Central Government Ministries &amp; Equivalent Organizations Directory"
      icon="mdi-bank-outline"
      :breadcrumbs="[{ label: 'ກົມຈັດຕັ້ງຂັ້ນສູນກາງ' }]"
    >
      <template #actions>
        <div class="relative w-full sm:w-72">
          <UiIcon name="mdi-magnify" size="18" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
          <input v-model="search" type="text" placeholder="ຄົ້ນຫາກະຊວງ ຫຼື ອົງການ..." class="tw-input pl-9">
        </div>
      </template>
    </UiPageHeader>

    <UiSkeleton v-if="loading" :rows="6" />

    <template v-else>
      <!-- Ministries Section -->
      <section class="space-y-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <h2 class="text-lg font-bold text-slate-900">ຂໍ້ມູນຂອງກະຊວງ</h2>
            <span class="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 ring-1 ring-teal-600/20">
              {{ filteredMinistry.length }} ກະຊວງ
            </span>
          </div>
          <span class="hidden text-xs text-slate-400 sm:inline">Ministries</span>
        </div>

        <UiEmptyState
          v-if="filteredMinistry.length === 0"
          icon="mdi-bank-off-outline"
          title="ບໍ່ພົບຂໍ້ມູນກະຊວງ"
          description="ລອງຄົ້ນຫາດ້ວຍຄຳອື່ນ ຫຼື ກວດສອບຂໍ້ມູນໃນລະບົບ"
        />

        <div v-else class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <article
            v-for="data in filteredMinistry"
            :key="data.id"
            class="tw-card group flex cursor-pointer flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-teal-300 hover:shadow-lg"
            @click="moveDepartment(data.id)"
          >
            <!-- Building Banner with Hover Zoom -->
            <div class="relative h-32 overflow-hidden bg-slate-900">
              <img
                src="/images/ministry-banner.jpg"
                alt="Ministry Building"
                class="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
              >
              <div class="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/30 to-transparent" />
              <span class="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-xs backdrop-blur-xs">
                <span class="h-1.5 w-1.5 rounded-full bg-white" />
                Active
              </span>
            </div>

            <!-- Overlapping Official Circular Emblem -->
            <div class="relative -mt-12 flex justify-center">
              <div class="h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-white p-1 shadow-md ring-1 ring-slate-200/80">
                <img
                  :src="data.profile || '/logo.png'"
                  alt="Ministry Emblem"
                  class="h-full w-full rounded-full object-cover"
                >
              </div>
            </div>

            <!-- Card Body -->
            <div class="flex flex-1 flex-col justify-between p-5 pt-3 text-center">
              <div>
                <h3 class="line-clamp-2 text-base font-bold text-slate-900 group-hover:text-teal-700 transition">
                  {{ data.ministry_title }}
                </h3>
                <p class="mt-1 text-[11px] font-medium text-slate-400">
                  Central Ministry • Lao PDR
                </p>
              </div>

              <div class="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3.5 text-xs">
                <div class="rounded-xl bg-slate-50 px-2.5 py-2">
                  <p class="text-[11px] text-slate-400">ຈຳນວນກົມ</p>
                  <p class="mt-0.5 font-bold text-slate-800">{{ getDeptCount(data.id) }}</p>
                </div>
                <div class="rounded-xl bg-slate-50 px-2.5 py-2">
                  <p class="text-[11px] text-slate-400">ພະນັກງານ</p>
                  <p class="mt-0.5 font-bold text-slate-800">{{ getEmployeeCount(data.id) }}</p>
                </div>
              </div>

              <div class="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  class="flex items-center justify-center gap-1 rounded-xl bg-teal-50/80 py-2 text-xs font-semibold text-teal-700 transition hover:bg-teal-600 hover:text-white cursor-pointer"
                  @click.stop="moveDepartment(data.id)"
                >
                  <span>ເບິ່ງກົມ</span>
                  <UiIcon name="mdi-arrow-right" size="15" />
                </button>
                <button
                  type="button"
                  class="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 cursor-pointer"
                  @click.stop="openEmployees(data)"
                >
                  <UiIcon name="mdi-account-group-outline" size="15" />
                  <span>ສະມາຊິກ</span>
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- Equivalent Organizations Section -->
      <section class="space-y-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <h2 class="text-lg font-bold text-slate-900">ຂໍ້ມູນອົງການທຽບເທົ່າກະຊວງ</h2>
            <span class="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-600/20">
              {{ filteredMinistry2.length }} ອົງການ
            </span>
          </div>
          <span class="hidden text-xs text-slate-400 sm:inline">Equivalent Organizations</span>
        </div>

        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <article
            v-for="data in filteredMinistry2"
            :key="data.id"
            class="tw-card group flex cursor-pointer flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg"
            @click="moveDepartment(data.id)"
          >
            <div class="relative h-32 overflow-hidden bg-slate-900">
              <img
                src="/images/ministry-banner.jpg"
                alt="Organization Building"
                class="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
              >
              <div class="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/30 to-transparent" />
              <span class="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-sky-500/90 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-xs backdrop-blur-xs">
                <span class="h-1.5 w-1.5 rounded-full bg-white" />
                Active
              </span>
            </div>

            <div class="relative -mt-12 flex justify-center">
              <div class="h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-white p-1 shadow-md ring-1 ring-slate-200/80">
                <img
                  :src="data.profile || '/logo.png'"
                  alt="Organization Emblem"
                  class="h-full w-full rounded-full object-cover"
                >
              </div>
            </div>

            <div class="flex flex-1 flex-col justify-between p-5 pt-3 text-center">
              <div>
                <h3 class="line-clamp-2 text-base font-bold text-slate-900 group-hover:text-sky-700 transition">
                  {{ data.ministry_title }}
                </h3>
                <p class="mt-1 text-[11px] font-medium text-slate-400">
                  Equivalent Organization • Lao PDR
                </p>
              </div>

              <div class="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3.5 text-xs">
                <div class="rounded-xl bg-slate-50 px-2.5 py-2">
                  <p class="text-[11px] text-slate-400">ຈຳນວນກົມ</p>
                  <p class="mt-0.5 font-bold text-slate-800">{{ getDeptCount(data.id) }}</p>
                </div>
                <div class="rounded-xl bg-slate-50 px-2.5 py-2">
                  <p class="text-[11px] text-slate-400">ພະນັກງານ</p>
                  <p class="mt-0.5 font-bold text-slate-800">{{ getEmployeeCount(data.id) }}</p>
                </div>
              </div>

              <div class="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  class="flex items-center justify-center gap-1 rounded-xl bg-sky-50/80 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-600 hover:text-white cursor-pointer"
                  @click.stop="moveDepartment(data.id)"
                >
                  <span>ເບິ່ງກົມ</span>
                  <UiIcon name="mdi-arrow-right" size="15" />
                </button>
                <button
                  type="button"
                  class="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 cursor-pointer"
                  @click.stop="openEmployees(data)"
                >
                  <UiIcon name="mdi-account-group-outline" size="15" />
                  <span>ສະມາຊິກ</span>
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>
    </template>

    <UiEmployeeManagerModal
      v-model="empModal"
      :entity-id="empEntityId"
      :entity-title="empEntityTitle"
      level="0"
      table-name="ກະຊວງ"
      :can-manage="canManage"
      @changed="getData"
    />
  </div>
</template>
