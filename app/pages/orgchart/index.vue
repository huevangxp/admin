<script setup lang="ts">
import OrgChartNode from '~/components/orgchart/OrgChartNode.vue'
import type { OrgChartTreeNode } from '~/components/orgchart/OrgChartNode.vue'

const api = useApi()
const toast = useToast()

const role = useCookie<string | null>('role')
const userId = useCookie<string | null>('userId')

const canManage = computed(() =>
  role.value === 'super_admin' || role.value === 'ministry_admin' || role.value === 'rural_admin',
)

const activeTab = ref<'central' | 'rural'>(role.value === 'rural_admin' ? 'rural' : 'central')
const loading = ref(true)
const search = ref('')
const selectedRootId = ref('')
const expandedKeys = ref<Record<string, boolean>>({
  'root-central': true,
  'root-rural': true,
})

// Raw datasets
const ministries = ref<any[]>([])
const centralDepts = ref<any[]>([])
const centralDivs = ref<any[]>([])
const provinces = ref<any[]>([])
const ruralDepts = ref<any[]>([])
const sectors = ref<any[]>([])
const districts = ref<any[]>([])
const offices = ref<any[]>([])
const units = ref<any[]>([])

// Remove modal state
const removeTarget = ref<OrgChartTreeNode | null>(null)
const removing = ref(false)

function normalizeList(res: any): any[] {
  if (Array.isArray(res)) return res
  if (Array.isArray(res?.rows)) return res.rows
  return []
}

async function fetchHierarchy() {
  loading.value = true
  try {
    const [
      minRes,
      cDeptRes,
      cDivRes,
      provRes,
      rDeptRes,
      secRes,
      distRes,
      offRes,
      unitRes,
    ] = await Promise.allSettled([
      api.get<any>('/ministryData'),
      api.get<any>('/departmentOga'),
      api.get<any>('/department'),
      api.get<any>('/province'),
      api.get<any>('/reports-provinces-department'),
      api.get<any>('/sector-all'),
      api.get<any>('/district-all'),
      api.get<any>('/reports-offices'),
      api.get<any>('/reports-units'),
    ])

    ministries.value = minRes.status === 'fulfilled' ? normalizeList(minRes.value) : []
    centralDepts.value = cDeptRes.status === 'fulfilled' ? normalizeList(cDeptRes.value) : []
    centralDivs.value = cDivRes.status === 'fulfilled' ? normalizeList(cDivRes.value) : []
    provinces.value = provRes.status === 'fulfilled' ? normalizeList(provRes.value) : []
    ruralDepts.value = rDeptRes.status === 'fulfilled' ? normalizeList(rDeptRes.value) : []
    sectors.value = secRes.status === 'fulfilled' ? normalizeList(secRes.value) : []
    districts.value = distRes.status === 'fulfilled' ? normalizeList(distRes.value) : []
    offices.value = offRes.status === 'fulfilled' ? normalizeList(offRes.value) : []
    units.value = unitRes.status === 'fulfilled' ? normalizeList(unitRes.value) : []
  }
  catch (err) {
    console.error(err)
    toast.error('ໂຫຼດຂໍ້ມູນແຜນຜັງກົງຈັກບໍ່ສຳເລັດ')
  }
  finally {
    loading.value = false
  }
}

const centralTree = computed<OrgChartTreeNode>(() => {
  let mins = ministries.value
  if (role.value === 'ministry_admin' && userId.value) {
    mins = mins.filter(m => String(m.id) === String(userId.value))
  }
  if (activeTab.value === 'central' && selectedRootId.value) {
    mins = mins.filter(m => String(m.id) === selectedRootId.value)
  }

  const ministryNodes: OrgChartTreeNode[] = mins.map((m) => {
    const depts = centralDepts.value.filter(d => String(d.ministry_id) === String(m.id))
    const deptNodes: OrgChartTreeNode[] = depts.map((d) => {
      const divs = centralDivs.value.filter(v => String(v.department_organization_id) === String(d.id))
      const divNodes: OrgChartTreeNode[] = divs.map(v => ({
        key: `cdiv-${v.id}`,
        id: v.id,
        kind: 'central_div',
        levelLabel: 'ພະແນກ',
        title: v.department_title || v.title || '—',
        to: `/ministry/departData/${d.id}`,
        deletable: true,
        children: [],
      }))

      return {
        key: `cdept-${d.id}`,
        id: d.id,
        kind: 'central_dept',
        levelLabel: 'ກົມ',
        title: d.department_organization_title || d.title || '—',
        to: `/ministry/departData/${d.id}`,
        deletable: true,
        children: divNodes,
      }
    })

    return {
      key: `min-${m.id}`,
      id: m.id,
      kind: 'ministry',
      levelLabel: m.role === 'equivalent_admin' ? 'ອົງການທຽບເທົ່າ' : 'ກະຊວງ',
      title: m.ministry_title || '—',
      subtitle: m.user_name ? `@${m.user_name}` : undefined,
      to: `/ministry/department/${m.id}`,
      deletable: true,
      children: deptNodes,
    }
  })

  return {
    key: 'root-central',
    id: 'root-central',
    kind: 'root',
    levelLabel: 'ຂັ້ນສູນກາງ',
    title: 'ລັດຖະບານ ສປປ ລາວ (ຂັ້ນສູນກາງ)',
    subtitle: `${ministryNodes.length} ກະຊວງ / ອົງການ`,
    deletable: false,
    children: ministryNodes,
  }
})

const ruralTree = computed<OrgChartTreeNode>(() => {
  let provs = provinces.value
  if (activeTab.value === 'rural' && selectedRootId.value) {
    provs = provs.filter(p => String(p.id) === selectedRootId.value)
  }

  const provNodes: OrgChartTreeNode[] = provs.map((p) => {
    const pDepts = ruralDepts.value.filter(d => String(d.province_id) === String(p.id))
    const pDeptNodes: OrgChartTreeNode[] = pDepts.map((d) => {
      const secs = sectors.value.filter(s => String(s.rarul_department_id) === String(d.id))
      const secNodes: OrgChartTreeNode[] = secs.map(s => ({
        key: `sec-${s.id}`,
        id: s.id,
        kind: 'sector',
        levelLabel: 'ຂະແໜງ',
        title: s.sector_title || s.title || '—',
        to: `/rural/sector/${d.id}`,
        deletable: true,
        children: [],
      }))

      return {
        key: `rdept-${d.id}`,
        id: d.id,
        kind: 'rural_dept',
        levelLabel: 'ພະແນກແຂວງ',
        title: d.title || d.department_title || '—',
        to: `/rural/sector/${d.id}`,
        deletable: true,
        children: secNodes,
      }
    })

    const pDists = districts.value.filter(c => String(c.province_id) === String(p.id))
    const distNodes: OrgChartTreeNode[] = pDists.map((c) => {
      const cOffices = offices.value.filter(o => String(o.city_id) === String(c.id))
      const officeNodes: OrgChartTreeNode[] = cOffices.map((o) => {
        const oUnits = units.value.filter(u => String(u.office_id) === String(o.id))
        const unitNodes: OrgChartTreeNode[] = oUnits.map(u => ({
          key: `unit-${u.id}`,
          id: u.id,
          kind: 'unit',
          levelLabel: 'ໜ່ວຍງານ',
          title: u.unit_title || u.title || '—',
          to: `/rural/cityUnit/${o.id}`,
          deletable: true,
          children: [],
        }))

        return {
          key: `off-${o.id}`,
          id: o.id,
          kind: 'office',
          levelLabel: 'ຫ້ອງການ',
          title: o.office_title || o.title || '—',
          to: `/rural/cityUnit/${o.id}`,
          deletable: true,
          children: unitNodes,
        }
      })

      return {
        key: `dist-${c.id}`,
        id: c.id,
        kind: 'district',
        levelLabel: 'ເມືອງ',
        title: c.title || '—',
        to: `/rural/cityOffice/${c.id}`,
        deletable: true,
        children: officeNodes,
      }
    })

    return {
      key: `prov-${p.id}`,
      id: p.id,
      kind: 'province',
      levelLabel: 'ແຂວງ',
      title: p.province_title || '—',
      subtitle: `${pDeptNodes.length} ພະແນກ • ${distNodes.length} ເມືອງ`,
      to: `/rural/department/${p.id}`,
      deletable: true,
      children: [...pDeptNodes, ...distNodes],
    }
  })

  return {
    key: 'root-rural',
    id: 'root-rural',
    kind: 'root',
    levelLabel: 'ຂັ້ນທ້ອງຖີ່ນ',
    title: 'ການປົກຄອງຂັ້ນທ້ອງຖີ່ນ (ແຂວງ / ເມືອງ)',
    subtitle: `${provNodes.length} ແຂວງ`,
    deletable: false,
    children: provNodes,
  }
})

function filterTreeByQuery(node: OrgChartTreeNode, query: string): OrgChartTreeNode | null {
  const matchesSelf = node.title.toLowerCase().includes(query) || node.levelLabel.toLowerCase().includes(query)
  const filteredChildren = node.children
    .map(child => filterTreeByQuery(child, query))
    .filter((child): child is OrgChartTreeNode => child !== null)

  if (matchesSelf || filteredChildren.length > 0) {
    return {
      ...node,
      children: matchesSelf && filteredChildren.length === 0 ? node.children : filteredChildren,
    }
  }
  return null
}

const activeTree = computed<OrgChartTreeNode>(() => {
  const base = activeTab.value === 'central' ? centralTree.value : ruralTree.value
  const q = search.value.trim().toLowerCase()
  if (!q) return base
  return filterTreeByQuery(base, q) ?? { ...base, children: [] }
})

const rootOptions = computed(() => {
  if (activeTab.value === 'central') {
    let mins = ministries.value
    if (role.value === 'ministry_admin' && userId.value) {
      mins = mins.filter(m => String(m.id) === String(userId.value))
    }
    return mins.map(m => ({ id: String(m.id), title: m.ministry_title }))
  }
  return provinces.value.map(p => ({ id: String(p.id), title: p.province_title }))
})

function toggleNode(key: string) {
  expandedKeys.value[key] = !expandedKeys.value[key]
}

function collectKeys(node: OrgChartTreeNode, acc: Record<string, boolean>, value: boolean) {
  acc[node.key] = value
  for (const child of node.children) {
    collectKeys(child, acc, value)
  }
}

function expandAll() {
  const next: Record<string, boolean> = {}
  collectKeys(activeTree.value, next, true)
  expandedKeys.value = { ...expandedKeys.value, ...next }
}

function collapseAll() {
  const next: Record<string, boolean> = {}
  collectKeys(activeTree.value, next, false)
  next[activeTree.value.key] = true
  expandedKeys.value = { ...expandedKeys.value, ...next }
}

watch(activeTab, () => {
  selectedRootId.value = ''
})

watch(search, (val) => {
  if (val.trim()) {
    expandAll()
  }
})

function getDeleteEndpoint(node: OrgChartTreeNode): string | null {
  switch (node.kind) {
    case 'ministry':
      return `/ministry/${node.id}`
    case 'central_dept':
      return `/department-organization/${node.id}`
    case 'central_div':
      return `/department/${node.id}`
    case 'province':
      return `/province/${node.id}`
    case 'rural_dept':
      return `/delete-rural/${node.id}`
    case 'sector':
      return `/sector/${node.id}`
    case 'district':
      return `/district/${node.id}`
    case 'office':
      return `/office/${node.id}`
    case 'unit':
      return `/office-unit/${node.id}`
    default:
      return null
  }
}

async function confirmRemoveOrg() {
  if (!removeTarget.value) return
  const endpoint = getDeleteEndpoint(removeTarget.value)
  if (!endpoint) return

  removing.value = true
  try {
    await api.delete(endpoint)
    toast.success(`ລຶບ "${removeTarget.value.title}" ສຳເລັດ`)
    removeTarget.value = null
    await fetchHierarchy()
  }
  catch (err) {
    console.error(err)
    toast.error('ລຶບຂໍ້ມູນອົງກອນບໍ່ສຳເລັດ')
  }
  finally {
    removing.value = false
  }
}

onMounted(() => {
  fetchHierarchy()
})
</script>

<template>
  <div class="space-y-6">
    <UiPageHeader
      title="ແຜນຜັງກົງຈັກການຈັດຕັ້ງ (Org Chart)"
      subtitle="ໂຄງສ້າງກົງຈັກຂັ້ນສູນກາງ ແລະ ຂັ້ນທ້ອງຖີ່ນ ພ້ອມຈັດການລຶບອົງກອນ"
      icon="mdi-sitemap-outline"
      :breadcrumbs="[{ label: 'ແຜນຜັງກົງຈັກ' }]"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            class="tw-btn-outline inline-flex items-center gap-1.5 text-xs"
            @click="expandAll"
          >
            <UiIcon name="mdi-unfold-more-horizontal" size="16" />
            <span>ຂະຫຍາຍທັງໝົດ</span>
          </button>
          <button
            type="button"
            class="tw-btn-ghost inline-flex items-center gap-1.5 border border-slate-200 bg-white text-xs"
            @click="collapseAll"
          >
            <UiIcon name="mdi-unfold-less-horizontal" size="16" />
            <span>ຫຍໍ້ທັງໝົດ</span>
          </button>
        </div>
      </template>
    </UiPageHeader>

    <!-- Controls Bar -->
    <div class="tw-card p-4 space-y-4">
      <div v-if="role === 'super_admin'" class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer"
          :class="activeTab === 'central'
            ? 'bg-primary text-white shadow-sm'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
          @click="activeTab = 'central'"
        >
          <UiIcon name="mdi-bank-outline" size="16" />
          <span>ຂັ້ນສູນກາງ (ກະຊວງ → ກົມ → ພະແນກ)</span>
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer"
          :class="activeTab === 'rural'
            ? 'bg-primary text-white shadow-sm'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
          @click="activeTab = 'rural'"
        >
          <UiIcon name="mdi-map-marker-radius-outline" size="16" />
          <span>ຂັ້ນທ້ອງຖີ່ນ (ແຂວງ → ພະແນກ/ເມືອງ → ຂະແໜງ/ຫ້ອງການ → ໜ່ວຍງານ)</span>
        </button>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="relative">
          <UiIcon name="mdi-magnify" size="18" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
          <input
            v-model="search"
            type="text"
            placeholder="ຄົ້ນຫາຊື່ອົງກອນໃນແຜນຜັງ..."
            class="tw-input pl-9"
          >
        </div>

        <select v-model="selectedRootId" class="tw-input">
          <option value="">
            {{ activeTab === 'central' ? '-- ທຸກກະຊວງ / ອົງການ --' : '-- ທຸກແຂວງ --' }}
          </option>
          <option v-for="opt in rootOptions" :key="opt.id" :value="opt.id">
            {{ opt.title }}
          </option>
        </select>
      </div>
    </div>

    <!-- Org Chart Canvas -->
    <div class="tw-card p-6">
      <UiSkeleton v-if="loading" :rows="6" />

      <div v-else class="overflow-x-auto pb-4">
        <div class="inline-flex min-w-full justify-center py-2">
          <OrgChartNode
            :node="activeTree"
            :expanded-keys="expandedKeys"
            :can-manage="canManage"
            :depth="0"
            @toggle="toggleNode"
            @remove="removeTarget = $event"
          />
        </div>
      </div>
    </div>

    <!-- Remove Org Confirmation Modal -->
    <UiModal
      :model-value="!!removeTarget"
      max-width="460px"
      @update:model-value="!$event && (removeTarget = null)"
    >
      <div class="p-6 text-center">
        <div class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <UiIcon name="mdi-alert-outline" size="26" />
        </div>
        <h3 class="text-base font-bold text-slate-900">ຢືນຢັນການລຶບອົງກອນ</h3>
        <p v-if="removeTarget" class="mt-2 text-sm text-slate-600">
          ທ່ານຕ້ອງການລຶບ <strong>{{ removeTarget.title }}</strong> ({{ removeTarget.levelLabel }}) ອອກຈາກລະບົບບໍ່?
        </p>
        <p
          v-if="removeTarget && removeTarget.children.length > 0"
          class="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 ring-1 ring-amber-200"
        >
          ຄຳເຕືອນ: ອົງກອນນີ້ມີຂໍ້ມູນຍ່ອຍ {{ removeTarget.children.length }} ລາຍການຢູ່ພາຍໃຕ້.
        </p>
        <div class="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            class="tw-btn-ghost flex-1 border border-slate-200"
            @click="removeTarget = null"
          >
            ຍົກເລີກ
          </button>
          <button
            type="button"
            class="tw-btn-danger flex-1"
            :disabled="removing"
            @click="confirmRemoveOrg"
          >
            {{ removing ? 'ກຳລັງລຶບ...' : 'ລຶບອົງກອນ' }}
          </button>
        </div>
      </div>
    </UiModal>
  </div>
</template>
