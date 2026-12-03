<script setup lang="ts">
import type { DataTableHeader, UploadResponse } from '~/types'

type TransferMode = 'district' | 'province' | 'department' | 'central-dept-org' | 'central-dept'

const props = defineProps<{
  scope: 'central' | 'rural'
}>()

const router = useRouter()
const route = useRoute()
const api = useApi()
const toast = useToast()

const isCentral = computed(() => props.scope === 'central')
const loading = ref(false)
const employees = ref<any[]>([])

// Lookup lists
const provinces = ref<any[]>([])
const filterDepartments = ref<any[]>([])
const filterDistricts = ref<any[]>([])
const ministries = ref<any[]>([])
const filterDeptOrgs = ref<any[]>([])
const filterCentralDepts = ref<any[]>([])

// Filters
const search = ref('')
const selectedLevel = ref<string>(String(route.query.level ?? ''))
const selectedProvinceId = ref<string>(String(route.query.province_id ?? ''))
const selectedDepartmentId = ref<string>(String(route.query.department_id ?? ''))
const selectedDistrictId = ref<string>(String(route.query.district_id ?? ''))
const selectedMinistryId = ref<string>(String(route.query.ministry_id ?? ''))
const selectedDeptOrgId = ref<string>(String(route.query.dept_org_id ?? ''))
const selectedCentralDeptId = ref<string>(String(route.query.central_dept_id ?? ''))

// Delete state
const deleteTarget = ref<any | null>(null)
const deleting = ref(false)

// Transfer / Promote modal state
const transferModal = ref(false)
const transferTarget = ref<any | null>(null)
const transferMode = ref<TransferMode>('district')
const transferring = ref(false)
const destProvinceId = ref('')
const destDepartmentId = ref('')
const destDistrictId = ref('')
const destMinistryId = ref('')
const destDeptOrgId = ref('')
const destCentralDeptId = ref('')
const destPosition = ref('')
const destDepartments = ref<any[]>([])
const destDistricts = ref<any[]>([])
const destDeptOrgs = ref<any[]>([])
const destCentralDepts = ref<any[]>([])
const loadingDest = ref(false)

// Create Employee modal state
const createModal = ref(false)
const creating = ref(false)
const uploadingPhoto = ref(false)
const createPreviewUrl = ref('')
const createTargetLevel = ref(props.scope === 'central' ? '1' : '7')
const createProvinceId = ref('')
const createDepartmentId = ref('')
const createDistrictId = ref('')
const createMinistryId = ref('')
const createDeptOrgId = ref('')
const createCentralDeptId = ref('')
const createDepartments = ref<any[]>([])
const createDistricts = ref<any[]>([])
const createDeptOrgs = ref<any[]>([])
const createCentralDepts = ref<any[]>([])
const createForm = reactive({
  profile: '',
  name: '',
  last_name: '',
  phone: '',
  position: 'ພະນັກງານ',
  address: '',
  details: '',
})

const positionOptions = ['ຫົວໜ້າ', 'ຄະນະ', 'ພະນັກງານ']

const levelOptions = computed(() => {
  if (isCentral.value) {
    return [
      { value: '', label: 'ທັງໝົດຂັ້ນສູນກາງ' },
      { value: '1', label: 'ກົມ (ສູນກາງ)' },
      { value: '2', label: 'ພະແນກ (ສູນກາງ)' },
      { value: '0', label: 'ຂັ້ນກະຊວງ' },
    ]
  }
  return [
    { value: '', label: 'ທັງໝົດຂັ້ນທ້ອງຖີ່ນ' },
    { value: '0', label: 'ຂັ້ນແຂວງ' },
    { value: '6', label: 'ພະແນກແຂວງ' },
    { value: '7', label: 'ຂັ້ນເມືອງ' },
    { value: '3', label: 'ຂະແໜງ' },
    { value: '4', label: 'ຫ້ອງການເມືອງ' },
    { value: '5', label: 'ໜ່ວຍງານ' },
  ]
})

const createLevelOptions = computed(() => {
  if (isCentral.value) {
    return [
      { value: '1', label: 'ກົມ (ຂັ້ນສູນກາງ)', tableName: 'ກົມ' },
      { value: '2', label: 'ພະແນກ (ຂັ້ນສູນກາງ)', tableName: 'ພະແນກ' },
    ]
  }
  return [
    { value: '7', label: 'ຂັ້ນເມືອງ (District)', tableName: 'ຂັ້ນເມືອງ' },
    { value: '6', label: 'ພະແນກແຂວງ (Province Dept)', tableName: 'ພະແນກແຂວງ' },
    { value: '0', label: 'ຂັ້ນແຂວງ (Province)', tableName: 'ແຂວງ' },
  ]
})

const transferModes = computed<{ value: TransferMode; label: string; desc: string; icon: string; level: number; tableName: string }[]>(() => {
  if (isCentral.value) {
    return [
      {
        value: 'central-dept-org',
        label: 'ຍ້າຍໄປກົມໃໝ່',
        desc: 'ຍ້າຍພະນັກງານໄປສັງກັດກົມ (ສູນກາງ)',
        icon: 'mdi-bank-transfer',
        level: 1,
        tableName: 'ກົມ',
      },
      {
        value: 'central-dept',
        label: 'ຍ້າຍໄປພະແນກ (ສູນກາງ)',
        desc: 'ຍ້າຍ/ອັບເດດໄປພະແນກຂັ້ນສູນກາງ',
        icon: 'mdi-office-building-cog-outline',
        level: 2,
        tableName: 'ພະແນກ',
      },
    ]
  }
  return [
    {
      value: 'district',
      label: 'ຍ້າຍໄປເມືອງໃໝ່',
      desc: 'ຍ້າຍພະນັກງານໄປສັງກັດເມືອງອື່ນ',
      icon: 'mdi-swap-horizontal',
      level: 7,
      tableName: 'ຂັ້ນເມືອງ',
    },
    {
      value: 'province',
      label: 'ເມືອງ → ແຂວງ',
      desc: 'ອັບເດດຈາກຂັ້ນເມືອງຂຶ້ນຂັ້ນແຂວງ',
      icon: 'mdi-arrow-up-bold-circle-outline',
      level: 0,
      tableName: 'ແຂວງ',
    },
    {
      value: 'department',
      label: 'ແຂວງ → ພະແນກ',
      desc: 'ອັບເດດຈາກຂັ້ນແຂວງໄປພະແນກແຂວງ',
      icon: 'mdi-office-building-cog-outline',
      level: 6,
      tableName: 'ພະແນກແຂວງ',
    },
  ]
})

const headers = computed<DataTableHeader[]>(() => [
  { title: 'ລ/ດ', key: 'idx', sortable: false },
  { title: 'ພະນັກງານ', key: 'name' },
  { title: 'ເບີໂທ', key: 'phone' },
  { title: 'ຕຳແໜ່ງ', key: 'position' },
  { title: 'ລະດັບ', key: 'level' },
  {
    title: isCentral.value ? 'ສັງກັດ (ກະຊວງ / ກົມ / ພະແນກ)' : 'ສັງກັດ (ແຂວງ / ພະແນກ / ເມືອງ)',
    key: 'organization_name',
  },
  { title: 'ຈັດການ', key: 'actions', sortable: false },
])

function normalizeList(res: any): any[] {
  if (Array.isArray(res)) return res
  if (Array.isArray(res?.rows)) return res.rows
  return []
}

async function fetchInitialLookups() {
  try {
    if (isCentral.value) {
      const minRes = await api.get<any>('/ministry')
      ministries.value = normalizeList(minRes)
    }
    else {
      const provRes = await api.get<any>('/province')
      provinces.value = normalizeList(provRes)
    }
  }
  catch (err) {
    console.error(err)
  }
}

async function fetchProvinceChildren(provinceId: string, target: 'filter' | 'dest' | 'create') {
  if (!provinceId) {
    if (target === 'filter') {
      filterDepartments.value = []
      filterDistricts.value = []
    }
    else if (target === 'dest') {
      destDepartments.value = []
      destDistricts.value = []
    }
    else {
      createDepartments.value = []
      createDistricts.value = []
    }
    return
  }

  if (target === 'dest') loadingDest.value = true
  try {
    const [deptRes, distRes] = await Promise.all([
      api.get<any>(`/rarul_department/${provinceId}`),
      api.get<any>(`/district/${provinceId}`),
    ])
    const depts = normalizeList(deptRes)
    const dists = normalizeList(distRes)
    if (target === 'filter') {
      filterDepartments.value = depts
      filterDistricts.value = dists
    }
    else if (target === 'dest') {
      destDepartments.value = depts
      destDistricts.value = dists
    }
    else {
      createDepartments.value = depts
      createDistricts.value = dists
    }
  }
  catch (err) {
    console.error(err)
  }
  finally {
    if (target === 'dest') loadingDest.value = false
  }
}

async function fetchDeptOrgs(ministryId: string, target: 'filter' | 'dest' | 'create') {
  if (!ministryId) {
    if (target === 'filter') {
      filterDeptOrgs.value = []
      filterCentralDepts.value = []
    }
    else if (target === 'dest') {
      destDeptOrgs.value = []
      destCentralDepts.value = []
    }
    else {
      createDeptOrgs.value = []
      createCentralDepts.value = []
    }
    return
  }
  if (target === 'dest') loadingDest.value = true
  try {
    const res = await api.get<any>(`/department-organizations/${ministryId}`)
    const rows = normalizeList(res)
    if (target === 'filter') filterDeptOrgs.value = rows
    else if (target === 'dest') destDeptOrgs.value = rows
    else createDeptOrgs.value = rows
  }
  catch (err) {
    console.error(err)
  }
  finally {
    if (target === 'dest') loadingDest.value = false
  }
}

async function fetchCentralDepts(deptOrgId: string, target: 'filter' | 'dest' | 'create') {
  if (!deptOrgId) {
    if (target === 'filter') filterCentralDepts.value = []
    else if (target === 'dest') destCentralDepts.value = []
    else createCentralDepts.value = []
    return
  }
  if (target === 'dest') loadingDest.value = true
  try {
    const res = await api.get<any>(`/select_all_department_id/${deptOrgId}`)
    const rows = normalizeList(res)
    if (target === 'filter') filterCentralDepts.value = rows
    else if (target === 'dest') destCentralDepts.value = rows
    else createCentralDepts.value = rows
  }
  catch (err) {
    console.error(err)
  }
  finally {
    if (target === 'dest') loadingDest.value = false
  }
}

async function fetchEmployees() {
  loading.value = true
  try {
    const params = new URLSearchParams()
    params.set('scope', props.scope)
    if (selectedLevel.value !== '') params.set('level', selectedLevel.value)
    if (selectedProvinceId.value) params.set('province_id', selectedProvinceId.value)
    if (selectedDepartmentId.value) params.set('department_id', selectedDepartmentId.value)
    if (selectedDistrictId.value) params.set('district_id', selectedDistrictId.value)
    if (selectedMinistryId.value) params.set('ministry_id', selectedMinistryId.value)
    if (selectedDeptOrgId.value) params.set('dept_org_id', selectedDeptOrgId.value)
    if (selectedCentralDeptId.value) params.set('from_db_id', selectedCentralDeptId.value)
    if (search.value.trim()) params.set('search', search.value.trim())

    const res = await api.get<any[]>(`/employee-directory?${params.toString()}`)
    employees.value = Array.isArray(res) ? res : []
  }
  catch (err) {
    console.error(err)
    employees.value = []
    toast.error('ໂຫຼດຂໍ້ມູນພະນັກງານບໍ່ສຳເລັດ')
  }
  finally {
    loading.value = false
  }
}

watch(selectedProvinceId, async (val) => {
  selectedDepartmentId.value = ''
  selectedDistrictId.value = ''
  await fetchProvinceChildren(val, 'filter')
  await fetchEmployees()
})

watch(selectedMinistryId, async (val) => {
  selectedDeptOrgId.value = ''
  selectedCentralDeptId.value = ''
  await fetchDeptOrgs(val, 'filter')
  await fetchEmployees()
})

watch(selectedDeptOrgId, async (val) => {
  selectedCentralDeptId.value = ''
  await fetchCentralDepts(val, 'filter')
  await fetchEmployees()
})

watch([selectedLevel, selectedDepartmentId, selectedDistrictId, selectedCentralDeptId], () => {
  fetchEmployees()
})

watch(destProvinceId, async (val) => {
  destDepartmentId.value = ''
  destDistrictId.value = ''
  await fetchProvinceChildren(val, 'dest')
})

watch(destMinistryId, async (val) => {
  destDeptOrgId.value = ''
  destCentralDeptId.value = ''
  await fetchDeptOrgs(val, 'dest')
})

watch(destDeptOrgId, async (val) => {
  destCentralDeptId.value = ''
  await fetchCentralDepts(val, 'dest')
})

watch(createProvinceId, async (val) => {
  createDepartmentId.value = ''
  createDistrictId.value = ''
  await fetchProvinceChildren(val, 'create')
})

watch(createMinistryId, async (val) => {
  createDeptOrgId.value = ''
  createCentralDeptId.value = ''
  await fetchDeptOrgs(val, 'create')
})

watch(createDeptOrgId, async (val) => {
  createCentralDeptId.value = ''
  await fetchCentralDepts(val, 'create')
})

let searchTimer: ReturnType<typeof setTimeout> | null = null
watch(search, () => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    fetchEmployees()
  }, 300)
})

onMounted(async () => {
  await fetchInitialLookups()
  if (!isCentral.value && selectedProvinceId.value) {
    await fetchProvinceChildren(selectedProvinceId.value, 'filter')
  }
  if (isCentral.value && selectedMinistryId.value) {
    await fetchDeptOrgs(selectedMinistryId.value, 'filter')
    if (selectedDeptOrgId.value) {
      await fetchCentralDepts(selectedDeptOrgId.value, 'filter')
    }
  }
  await fetchEmployees()
})

function resetFilters() {
  search.value = ''
  selectedLevel.value = ''
  selectedProvinceId.value = ''
  selectedDepartmentId.value = ''
  selectedDistrictId.value = ''
  selectedMinistryId.value = ''
  selectedDeptOrgId.value = ''
  selectedCentralDeptId.value = ''
  filterDepartments.value = []
  filterDistricts.value = []
  filterDeptOrgs.value = []
  filterCentralDepts.value = []
  fetchEmployees()
}

function levelBadgeClass(level: number | string, tableName?: string) {
  const n = Number(level)
  if (n === 0 && tableName === 'ກະຊວງ') return 'bg-purple-50 text-purple-700 ring-purple-600/20'
  if (n === 0) return 'bg-sky-50 text-sky-700 ring-sky-600/20'
  if (n === 6) return 'bg-teal-50 text-teal-700 ring-teal-600/20'
  if (n === 7) return 'bg-amber-50 text-amber-700 ring-amber-600/20'
  if (n === 1 || n === 2) return 'bg-indigo-50 text-indigo-700 ring-indigo-600/20'
  return 'bg-slate-100 text-slate-700 ring-slate-500/20'
}

const stats = computed(() => {
  const total = employees.value.length
  if (isCentral.value) {
    const ministryCount = employees.value.filter(e => Number(e.level) === 0).length
    const deptOrgCount = employees.value.filter(e => Number(e.level) === 1).length
    const centralDeptCount = employees.value.filter(e => Number(e.level) === 2).length
    return { total, ministryCount, deptOrgCount, centralDeptCount }
  }
  const provinceCount = employees.value.filter(e => Number(e.level) === 0).length
  const deptCount = employees.value.filter(e => Number(e.level) === 6).length
  const districtCount = employees.value.filter(e => Number(e.level) === 7).length
  return { total, provinceCount, deptCount, districtCount }
})

async function openCreateModal() {
  createForm.profile = ''
  createForm.name = ''
  createForm.last_name = ''
  createForm.phone = ''
  createForm.position = 'ພະນັກງານ'
  createForm.address = ''
  createForm.details = ''
  createPreviewUrl.value = ''

  if (isCentral.value) {
    createTargetLevel.value = selectedCentralDeptId.value ? '2' : '1'
    createMinistryId.value = selectedMinistryId.value
    createModal.value = true
    if (createMinistryId.value) {
      await fetchDeptOrgs(createMinistryId.value, 'create')
      createDeptOrgId.value = selectedDeptOrgId.value
      if (createDeptOrgId.value) {
        await fetchCentralDepts(createDeptOrgId.value, 'create')
        createCentralDeptId.value = selectedCentralDeptId.value
      }
    }
  }
  else {
    if (selectedDistrictId.value) createTargetLevel.value = '7'
    else if (selectedDepartmentId.value) createTargetLevel.value = '6'
    else if (selectedProvinceId.value) createTargetLevel.value = '0'
    else createTargetLevel.value = '7'

    createProvinceId.value = selectedProvinceId.value
    createModal.value = true
    if (createProvinceId.value) {
      await fetchProvinceChildren(createProvinceId.value, 'create')
      createDepartmentId.value = selectedDepartmentId.value
      createDistrictId.value = selectedDistrictId.value
    }
  }
}

function triggerCreatePhoto() {
  document.getElementById('emp-modal-photo')?.click()
}

async function onCreatePhotoChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  createPreviewUrl.value = URL.createObjectURL(file)
  uploadingPhoto.value = true
  try {
    const formData = new FormData()
    formData.append('file', file)
    const res = await api.post<UploadResponse>('upload', formData)
    createForm.profile = res?.url ?? ''
  }
  catch (err) {
    console.error(err)
    toast.error('ອັບໂຫຼດຮູບບໍ່ສຳເລັດ')
  }
  finally {
    uploadingPhoto.value = false
  }
}

const createEntityId = computed(() => {
  if (createTargetLevel.value === '0') return createProvinceId.value
  if (createTargetLevel.value === '6') return createDepartmentId.value
  if (createTargetLevel.value === '7') return createDistrictId.value
  if (createTargetLevel.value === '1') return createDeptOrgId.value
  if (createTargetLevel.value === '2') return createCentralDeptId.value
  return ''
})

async function submitCreateEmployee() {
  if (!createEntityId.value) {
    toast.error('ກະລຸນາເລືອກໜ່ວຍງານສັງກັດກ່ອນ')
    return
  }
  if (!createForm.name.trim()) {
    toast.error('ກະລຸນາປ້ອນຊື່ພະນັກງານ')
    return
  }
  const meta = createLevelOptions.value.find(o => o.value === createTargetLevel.value)
  creating.value = true
  try {
    await api.post('/employee', {
      from_db_id: createEntityId.value,
      profile: createForm.profile,
      name: createForm.name.trim(),
      last_name: createForm.last_name.trim(),
      phone: createForm.phone.trim(),
      position: createForm.position,
      address: createForm.address.trim(),
      details: createForm.details.trim(),
      level: Number(createTargetLevel.value),
      table_name: meta?.tableName || '',
    })
    toast.success('ເພີ່ມພະນັກງານສຳເລັດ')
    createModal.value = false
    await fetchEmployees()
  }
  catch (err) {
    console.error(err)
    toast.error('ບັນທຶກຂໍ້ມູນບໍ່ສຳເລັດ')
  }
  finally {
    creating.value = false
  }
}

function goEditEmployee(emp: any) {
  router.push({
    path: `/employee/update/${emp.id}`,
    query: {
      tableName: emp.table_name || '',
      title: emp.organization_name || '',
    },
  })
}

async function openTransferModal(emp: any) {
  transferTarget.value = emp
  destPosition.value = emp.position || ''
  const currentLevel = Number(emp.level)

  if (isCentral.value) {
    transferMode.value = currentLevel === 1 ? 'central-dept' : 'central-dept-org'
    destMinistryId.value = emp.ministry_id ? String(emp.ministry_id) : ''
    destDeptOrgId.value = ''
    destCentralDeptId.value = ''
    transferModal.value = true
    if (destMinistryId.value) {
      await fetchDeptOrgs(destMinistryId.value, 'dest')
    }
    else {
      destDeptOrgs.value = []
      destCentralDepts.value = []
    }
    return
  }

  transferMode.value = currentLevel === 0 ? 'department' : 'district'
  destProvinceId.value = emp.province_id ? String(emp.province_id) : ''
  destDepartmentId.value = ''
  destDistrictId.value = ''
  transferModal.value = true

  if (destProvinceId.value) {
    await fetchProvinceChildren(destProvinceId.value, 'dest')
  }
  else {
    destDepartments.value = []
    destDistricts.value = []
  }
}

const activeTransferMeta = computed(() => {
  return transferModes.value.find(m => m.value === transferMode.value) || transferModes.value[0]!
})

const canSubmitTransfer = computed(() => {
  if (!transferTarget.value?.id) return false
  if (isCentral.value) {
    if (!destMinistryId.value || !destDeptOrgId.value) return false
    if (transferMode.value === 'central-dept') return !!destCentralDeptId.value
    return true
  }
  if (!destProvinceId.value) return false
  if (transferMode.value === 'district') return !!destDistrictId.value
  if (transferMode.value === 'department') return !!destDepartmentId.value
  return true
})

async function submitTransfer() {
  if (!canSubmitTransfer.value || !transferTarget.value) return

  let targetFromDbId = destProvinceId.value
  if (transferMode.value === 'district') targetFromDbId = destDistrictId.value
  else if (transferMode.value === 'department') targetFromDbId = destDepartmentId.value
  else if (transferMode.value === 'central-dept-org') targetFromDbId = destDeptOrgId.value
  else if (transferMode.value === 'central-dept') targetFromDbId = destCentralDeptId.value

  transferring.value = true
  try {
    await api.put(`/transfer-employee/${transferTarget.value.id}`, {
      target_level: activeTransferMeta.value.level,
      target_table_name: activeTransferMeta.value.tableName,
      target_from_db_id: targetFromDbId,
      position: destPosition.value,
    })
    toast.success('ຍ້າຍ / ອັບເດດສັງກັດພະນັກງານສຳເລັດ')
    transferModal.value = false
    transferTarget.value = null
    await fetchEmployees()
  }
  catch (err: any) {
    console.error(err)
    toast.error(err?.data?.message || 'ຍ້າຍພະນັກງານບໍ່ສຳເລັດ')
  }
  finally {
    transferring.value = false
  }
}

async function confirmDelete() {
  if (!deleteTarget.value?.id) return
  deleting.value = true
  try {
    await api.delete(`/delete-employee/${deleteTarget.value.id}`)
    toast.success('ລຶບຂໍ້ມູນພະນັກງານສຳເລັດ')
    deleteTarget.value = null
    await fetchEmployees()
  }
  catch (err) {
    console.error(err)
    toast.error('ລຶບຂໍ້ມູນບໍ່ສຳເລັດ')
  }
  finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <UiPageHeader
      :title="isCentral ? 'ພະນັກງານຂັ້ນສູນກາງ' : 'ພະນັກງານຂັ້ນທ້ອງຖີ່ນ'"
      :subtitle="isCentral
        ? 'ຄົ້ນຫາ, ເລືອກຕາມ ກະຊວງ • ກົມ • ພະແນກ ແລະ ຍ້າຍສັງກັດພະນັກງານຂັ້ນສູນກາງ'
        : 'ຄົ້ນຫາ, ເລືອກຕາມ ແຂວງ • ພະແນກ • ເມືອງ ແລະ ຍ້າຍ/ອັບເດດລະດັບສັງກັດພະນັກງານຂັ້ນທ້ອງຖີ່ນ'"
      :icon="isCentral ? 'mdi-bank-outline' : 'mdi-home-city-outline'"
    >
      <template #actions>
        <button
          type="button"
          class="tw-btn-primary"
          @click="openCreateModal"
        >
          <UiIcon name="mdi-account-plus-outline" size="18" />
          <span>ເພີ່ມພະນັກງານ</span>
        </button>
      </template>
    </UiPageHeader>

    <!-- Summary Cards -->
    <div v-if="isCentral" class="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div class="tw-card p-4">
        <p class="text-xs font-medium text-slate-500">ທັງໝົດຂັ້ນສູນກາງ</p>
        <p class="mt-1 text-2xl font-bold text-slate-900">{{ stats.total }}</p>
      </div>
      <div class="tw-card p-4">
        <p class="text-xs font-medium text-slate-500">ຂັ້ນກະຊວງ</p>
        <p class="mt-1 text-2xl font-bold text-purple-600">{{ stats.ministryCount }}</p>
      </div>
      <div class="tw-card p-4">
        <p class="text-xs font-medium text-slate-500">ຂັ້ນກົມ</p>
        <p class="mt-1 text-2xl font-bold text-indigo-600">{{ stats.deptOrgCount }}</p>
      </div>
      <div class="tw-card p-4">
        <p class="text-xs font-medium text-slate-500">ຂັ້ນພະແນກ (ສູນກາງ)</p>
        <p class="mt-1 text-2xl font-bold text-teal-600">{{ stats.centralDeptCount }}</p>
      </div>
    </div>

    <div v-else class="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div class="tw-card p-4">
        <p class="text-xs font-medium text-slate-500">ທັງໝົດຂັ້ນທ້ອງຖີ່ນ</p>
        <p class="mt-1 text-2xl font-bold text-slate-900">{{ stats.total }}</p>
      </div>
      <div class="tw-card p-4">
        <p class="text-xs font-medium text-slate-500">ຂັ້ນແຂວງ</p>
        <p class="mt-1 text-2xl font-bold text-sky-600">{{ stats.provinceCount }}</p>
      </div>
      <div class="tw-card p-4">
        <p class="text-xs font-medium text-slate-500">ພະແນກແຂວງ</p>
        <p class="mt-1 text-2xl font-bold text-teal-600">{{ stats.deptCount }}</p>
      </div>
      <div class="tw-card p-4">
        <p class="text-xs font-medium text-slate-500">ຂັ້ນເມືອງ</p>
        <p class="mt-1 text-2xl font-bold text-amber-600">{{ stats.districtCount }}</p>
      </div>
    </div>

    <!-- Search & Hierarchical Filters -->
    <div class="tw-card p-4 space-y-4">
      <div class="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
        <!-- Search -->
        <div>
          <label class="mb-1 block text-xs font-semibold text-slate-600">ຄົ້ນຫາພະນັກງານ</label>
          <div class="relative">
            <input
              v-model="search"
              type="text"
              placeholder="ຊື່, ນາມສະກຸນ, ເບີໂທ, ຕຳແໜ່ງ..."
              class="tw-input pr-9"
            >
            <span class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">
              <UiIcon name="mdi-magnify" size="18" />
            </span>
          </div>
        </div>

        <!-- Level -->
        <div>
          <label class="mb-1 block text-xs font-semibold text-slate-600">ລະດັບ / ປະເພດ</label>
          <select v-model="selectedLevel" class="tw-input">
            <option v-for="opt in levelOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
        </div>

        <!-- Central Filters -->
        <template v-if="isCentral">
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">ເລືອກກະຊວງ</label>
            <select v-model="selectedMinistryId" class="tw-input">
              <option value="">-- ທຸກກະຊວງ --</option>
              <option v-for="m in ministries" :key="m.id" :value="String(m.id)">
                {{ m.ministry_title }}
              </option>
            </select>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">ເລືອກກົມ</label>
            <select
              v-model="selectedDeptOrgId"
              class="tw-input"
              :disabled="!selectedMinistryId"
            >
              <option value="">-- ທຸກກົມ --</option>
              <option v-for="org in filterDeptOrgs" :key="org.id" :value="String(org.id)">
                {{ org.department_organization_title }}
              </option>
            </select>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">ເລືອກພະແນກ</label>
            <select
              v-model="selectedCentralDeptId"
              class="tw-input"
              :disabled="!selectedDeptOrgId"
            >
              <option value="">-- ທຸກພະແນກ --</option>
              <option v-for="cd in filterCentralDepts" :key="cd.id" :value="String(cd.id)">
                {{ cd.department_title }}
              </option>
            </select>
          </div>
        </template>

        <!-- Rural Filters -->
        <template v-else>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">ເລືອກແຂວງ</label>
            <select v-model="selectedProvinceId" class="tw-input">
              <option value="">-- ທຸກແຂວງ --</option>
              <option v-for="p in provinces" :key="p.id" :value="String(p.id)">
                {{ p.province_title }}
              </option>
            </select>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">ເລືອກພະແນກແຂວງ</label>
            <select
              v-model="selectedDepartmentId"
              class="tw-input"
              :disabled="!selectedProvinceId"
            >
              <option value="">-- ທຸກພະແນກ --</option>
              <option v-for="d in filterDepartments" :key="d.id" :value="String(d.id)">
                {{ d.title }}
              </option>
            </select>
          </div>

          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-600">ເລືອກເມືອງ</label>
            <select
              v-model="selectedDistrictId"
              class="tw-input"
              :disabled="!selectedProvinceId"
            >
              <option value="">-- ທຸກເມືອງ --</option>
              <option v-for="dist in filterDistricts" :key="dist.id" :value="String(dist.id)">
                {{ dist.title }}
              </option>
            </select>
          </div>
        </template>
      </div>

      <div class="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
        <button
          type="button"
          class="tw-btn-ghost border border-slate-200 px-3 py-1.5 text-xs"
          @click="resetFilters"
        >
          <UiIcon name="mdi-filter-off-outline" size="15" />
          <span>ລ້າງຕົວກອງ</span>
        </button>
      </div>
    </div>

    <!-- Employee Table -->
    <div class="tw-card overflow-hidden">
      <UiDataTable
        :headers="headers"
        :items="employees"
        :loading="loading"
        :items-per-page="15"
        no-data-text="ບໍ່ພົບຂໍ້ມູນພະນັກງານຕາມເງື່ອນໄຂ"
      >
        <template #item.idx="{ index }">
          <span class="font-medium text-slate-500">{{ index + 1 }}</span>
        </template>

        <template #item.name="{ item }">
          <div class="flex items-center gap-3">
            <img
              :src="item.profile || '/logo.png'"
              alt="profile"
              class="h-9 w-9 shrink-0 rounded-full border border-slate-200 object-cover"
            >
            <div class="min-w-0">
              <p class="truncate font-semibold text-slate-900">
                {{ item.name }} {{ item.last_name }}
              </p>
              <p v-if="item.address" class="truncate text-xs text-slate-400">
                {{ item.address }}
              </p>
            </div>
          </div>
        </template>

        <template #item.level="{ item }">
          <span
            class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset"
            :class="levelBadgeClass(item.level, item.table_name)"
          >
            {{ item.level_label || item.table_name }}
          </span>
        </template>

        <template #item.organization_name="{ item }">
          <div class="space-y-0.5">
            <p class="font-medium text-slate-800">
              {{ item.organization_name || '-' }}
            </p>
            <p v-if="item.province_title && Number(item.level) !== 0" class="text-xs text-slate-500">
              {{ item.province_title }}
            </p>
            <p v-else-if="item.ministry_title && item.table_name !== 'ກະຊວງ'" class="text-xs text-slate-500">
              {{ item.ministry_title }}
            </p>
          </div>
        </template>

        <template #item.actions="{ item }">
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-100 cursor-pointer"
              title="ຍ້າຍ / ອັບເດດສັງກັດ"
              @click="openTransferModal(item)"
            >
              <UiIcon name="mdi-account-switch-outline" size="15" />
              <span>ຍ້າຍ/ອັບເດດ</span>
            </button>

            <button
              type="button"
              class="rounded-lg p-1.5 text-sky-600 transition hover:bg-sky-50 cursor-pointer"
              title="ແກ້ໄຂ"
              @click="goEditEmployee(item)"
            >
              <UiIcon name="mdi-pencil-outline" size="17" />
            </button>

            <button
              type="button"
              class="rounded-lg p-1.5 text-red-500 transition hover:bg-red-50 cursor-pointer"
              title="ລຶບ"
              @click="deleteTarget = item"
            >
              <UiIcon name="mdi-delete-outline" size="17" />
            </button>
          </div>
        </template>
      </UiDataTable>
    </div>

    <!-- Create Employee Modal -->
    <UiModal v-model="createModal" max-width="680px">
      <div class="bg-gradient-to-r from-[#0F766E] to-[#0D9488] px-6 py-4 text-white">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <UiIcon name="mdi-account-plus-outline" size="22" color="text-white" />
            </div>
            <div>
              <h3 class="text-base font-bold">
                {{ isCentral ? 'ເພີ່ມພະນັກງານຂັ້ນສູນກາງ' : 'ເພີ່ມພະນັກງານຂັ້ນທ້ອງຖີ່ນ' }}
              </h3>
              <p class="text-xs text-teal-100">ເລືອກໜ່ວຍງານສັງກັດ ແລະ ປ້ອນຂໍ້ມູນພະນັກງານ</p>
            </div>
          </div>
          <button
            type="button"
            class="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
            @click="createModal = false"
          >
            <UiIcon name="mdi-close" size="20" />
          </button>
        </div>
      </div>

      <div class="max-h-[78vh] overflow-y-auto p-6 space-y-5">
        <div class="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">
            1. ໜ່ວຍງານສັງກັດ
          </p>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">ລະດັບ *</label>
              <select v-model="createTargetLevel" class="tw-input bg-white">
                <option v-for="opt in createLevelOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
            </div>

            <template v-if="isCentral">
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">ກະຊວງ *</label>
                <select v-model="createMinistryId" class="tw-input bg-white">
                  <option value="">-- ເລືອກກະຊວງ --</option>
                  <option v-for="m in ministries" :key="m.id" :value="String(m.id)">
                    {{ m.ministry_title }}
                  </option>
                </select>
              </div>
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">ກົມ *</label>
                <select v-model="createDeptOrgId" class="tw-input bg-white" :disabled="!createMinistryId">
                  <option value="">-- ເລືອກກົມ --</option>
                  <option v-for="org in createDeptOrgs" :key="org.id" :value="String(org.id)">
                    {{ org.department_organization_title }}
                  </option>
                </select>
              </div>
              <div v-if="createTargetLevel === '2'">
                <label class="mb-1 block text-xs font-semibold text-slate-700">ພະແນກ (ສູນກາງ) *</label>
                <select v-model="createCentralDeptId" class="tw-input bg-white" :disabled="!createDeptOrgId">
                  <option value="">-- ເລືອກພະແນກ --</option>
                  <option v-for="cd in createCentralDepts" :key="cd.id" :value="String(cd.id)">
                    {{ cd.department_title }}
                  </option>
                </select>
              </div>
            </template>

            <template v-else>
              <div>
                <label class="mb-1 block text-xs font-semibold text-slate-700">ແຂວງ *</label>
                <select v-model="createProvinceId" class="tw-input bg-white">
                  <option value="">-- ເລືອກແຂວງ --</option>
                  <option v-for="p in provinces" :key="p.id" :value="String(p.id)">
                    {{ p.province_title }}
                  </option>
                </select>
              </div>
              <div v-if="createTargetLevel === '6'">
                <label class="mb-1 block text-xs font-semibold text-slate-700">ພະແນກແຂວງ *</label>
                <select v-model="createDepartmentId" class="tw-input bg-white" :disabled="!createProvinceId">
                  <option value="">-- ເລືອກພະແນກ --</option>
                  <option v-for="d in createDepartments" :key="d.id" :value="String(d.id)">
                    {{ d.title }}
                  </option>
                </select>
              </div>
              <div v-if="createTargetLevel === '7'">
                <label class="mb-1 block text-xs font-semibold text-slate-700">ເມືອງ *</label>
                <select v-model="createDistrictId" class="tw-input bg-white" :disabled="!createProvinceId">
                  <option value="">-- ເລືອກເມືອງ --</option>
                  <option v-for="dist in createDistricts" :key="dist.id" :value="String(dist.id)">
                    {{ dist.title }}
                  </option>
                </select>
              </div>
            </template>
          </div>
        </div>

        <div class="space-y-3">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">
            2. ຂໍ້ມູນສ່ວນຕົວພະນັກງານ
          </p>

          <div class="flex items-center gap-4">
            <img
              :src="createPreviewUrl || createForm.profile || '/logo.png'"
              alt="preview"
              class="h-14 w-14 rounded-full border border-slate-200 object-cover"
            >
            <div>
              <input
                id="emp-modal-photo"
                type="file"
                accept="image/*"
                class="hidden"
                @change="onCreatePhotoChange"
              >
              <button
                type="button"
                class="tw-btn-ghost border border-slate-200 px-3 py-1.5 text-xs"
                :disabled="uploadingPhoto"
                @click="triggerCreatePhoto"
              >
                <UiIcon name="mdi-camera-outline" size="16" />
                <span>{{ uploadingPhoto ? 'ກຳລັງອັບໂຫຼດ...' : 'ເລືອກຮູບພາບ' }}</span>
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">ຊື່ *</label>
              <input v-model="createForm.name" type="text" placeholder="ຊື່..." class="tw-input">
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">ນາມສະກຸນ</label>
              <input v-model="createForm.last_name" type="text" placeholder="ນາມສະກຸນ..." class="tw-input">
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">ເບີໂທ</label>
              <input v-model="createForm.phone" type="text" placeholder="020..." class="tw-input">
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">ຕຳແໜ່ງ</label>
              <select v-model="createForm.position" class="tw-input">
                <option v-for="pos in positionOptions" :key="pos" :value="pos">
                  {{ pos }}
                </option>
              </select>
            </div>
            <div class="sm:col-span-2">
              <label class="mb-1 block text-xs font-semibold text-slate-700">ທີ່ຢູ່</label>
              <input v-model="createForm.address" type="text" placeholder="ບ້ານ, ເມືອງ, ແຂວງ..." class="tw-input">
            </div>
            <div class="sm:col-span-2">
              <label class="mb-1 block text-xs font-semibold text-slate-700">ປະຫວັດ / ລາຍລະອຽດ</label>
              <textarea v-model="createForm.details" rows="2" placeholder="ລາຍລະອຽດເພີ່ມເຕີມ..." class="tw-input" />
            </div>
          </div>
        </div>

        <div class="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            class="tw-btn-ghost border border-slate-200"
            @click="createModal = false"
          >
            ຍົກເລີກ
          </button>
          <button
            type="button"
            class="tw-btn-primary"
            :disabled="creating || uploadingPhoto"
            @click="submitCreateEmployee"
          >
            <UiIcon name="mdi-content-save-outline" size="18" />
            <span>{{ creating ? 'ກຳລັງບັນທຶກ...' : 'ບັນທຶກພະນັກງານ' }}</span>
          </button>
        </div>
      </div>
    </UiModal>

    <!-- Transfer / Promote Modal -->
    <UiModal v-model="transferModal" max-width="640px">
      <div class="bg-gradient-to-r from-[#0F766E] to-[#0D9488] px-6 py-4 text-white">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <UiIcon name="mdi-account-switch-outline" size="22" color="text-white" />
            </div>
            <div>
              <h3 class="text-base font-bold">ຍ້າຍ / ອັບເດດສັງກັດພະນັກງານ</h3>
              <p v-if="transferTarget" class="text-xs text-teal-100">
                {{ transferTarget.name }} {{ transferTarget.last_name }} • ປັດຈຸບັນ: {{ transferTarget.level_label }} ({{ transferTarget.organization_name || '-' }})
              </p>
            </div>
          </div>
          <button
            type="button"
            class="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
            @click="transferModal = false"
          >
            <UiIcon name="mdi-close" size="20" />
          </button>
        </div>
      </div>

      <div class="p-6 space-y-5">
        <div>
          <label class="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
            1. ເລືອກປະເພດການຍ້າຍ / ອັບເດດ
          </label>
          <div
            class="grid grid-cols-1 gap-2.5"
            :class="isCentral ? 'sm:grid-cols-2' : 'sm:grid-cols-3'"
          >
            <button
              v-for="mode in transferModes"
              :key="mode.value"
              type="button"
              class="flex flex-col items-start rounded-xl border p-3 text-left transition cursor-pointer"
              :class="transferMode === mode.value
                ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-600'
                : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'"
              @click="transferMode = mode.value"
            >
              <div class="flex items-center gap-1.5 text-xs font-bold" :class="transferMode === mode.value ? 'text-teal-700' : 'text-slate-800'">
                <UiIcon :name="mode.icon" size="16" />
                <span>{{ mode.label }}</span>
              </div>
              <p class="mt-1 text-[11px] text-slate-500">{{ mode.desc }}</p>
            </button>
          </div>
        </div>

        <div class="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <label class="block text-xs font-semibold uppercase tracking-wider text-slate-500">
            2. ເລືອກໜ່ວຍງານປາຍທາງ
          </label>

          <!-- Central Destination -->
          <template v-if="isCentral">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">ກະຊວງປາຍທາງ *</label>
              <select v-model="destMinistryId" class="tw-input bg-white">
                <option value="">-- ເລືອກກະຊວງ --</option>
                <option v-for="m in ministries" :key="m.id" :value="String(m.id)">
                  {{ m.ministry_title }}
                </option>
              </select>
            </div>

            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">ກົມປາຍທາງ *</label>
              <select
                v-model="destDeptOrgId"
                class="tw-input bg-white"
                :disabled="!destMinistryId || loadingDest"
              >
                <option value="">-- ເລືອກກົມ --</option>
                <option v-for="org in destDeptOrgs" :key="org.id" :value="String(org.id)">
                  {{ org.department_organization_title }}
                </option>
              </select>
            </div>

            <div v-if="transferMode === 'central-dept'">
              <label class="mb-1 block text-xs font-semibold text-slate-700">ພະແນກປາຍທາງ *</label>
              <select
                v-model="destCentralDeptId"
                class="tw-input bg-white"
                :disabled="!destDeptOrgId || loadingDest"
              >
                <option value="">-- ເລືອກພະແນກ --</option>
                <option v-for="cd in destCentralDepts" :key="cd.id" :value="String(cd.id)">
                  {{ cd.department_title }}
                </option>
              </select>
            </div>
          </template>

          <!-- Rural Destination -->
          <template v-else>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-700">ແຂວງປາຍທາງ *</label>
              <select v-model="destProvinceId" class="tw-input bg-white">
                <option value="">-- ເລືອກແຂວງ --</option>
                <option v-for="p in provinces" :key="p.id" :value="String(p.id)">
                  {{ p.province_title }}
                </option>
              </select>
            </div>

            <div v-if="transferMode === 'district'">
              <label class="mb-1 block text-xs font-semibold text-slate-700">ເມືອງໃໝ່ *</label>
              <select
                v-model="destDistrictId"
                class="tw-input bg-white"
                :disabled="!destProvinceId || loadingDest"
              >
                <option value="">-- ເລືອກເມືອງ --</option>
                <option v-for="d in destDistricts" :key="d.id" :value="String(d.id)">
                  {{ d.title }}
                </option>
              </select>
            </div>

            <div v-if="transferMode === 'department'">
              <label class="mb-1 block text-xs font-semibold text-slate-700">ພະແນກແຂວງປາຍທາງ *</label>
              <select
                v-model="destDepartmentId"
                class="tw-input bg-white"
                :disabled="!destProvinceId || loadingDest"
              >
                <option value="">-- ເລືອກພະແນກ --</option>
                <option v-for="dept in destDepartments" :key="dept.id" :value="String(dept.id)">
                  {{ dept.title }}
                </option>
              </select>
            </div>
          </template>

          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700">ຕຳແໜ່ງ (ຖ້າຕ້ອງການປ່ຽນ)</label>
            <input
              v-model="destPosition"
              type="text"
              placeholder="ຕຳແໜ່ງໃໝ່..."
              class="tw-input bg-white"
            >
          </div>
        </div>

        <div class="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            class="tw-btn-ghost border border-slate-200"
            @click="transferModal = false"
          >
            ຍົກເລີກ
          </button>
          <button
            type="button"
            class="tw-btn-primary"
            :disabled="!canSubmitTransfer || transferring"
            @click="submitTransfer"
          >
            <UiIcon name="mdi-check-circle-outline" size="18" />
            <span>{{ transferring ? 'ກຳລັງບັນທຶກ...' : 'ຢືນຢັນການຍ້າຍ' }}</span>
          </button>
        </div>
      </div>
    </UiModal>

    <!-- Delete Confirmation Modal -->
    <UiModal
      :model-value="!!deleteTarget"
      max-width="420px"
      @update:model-value="!$event && (deleteTarget = null)"
    >
      <div class="p-6 text-center">
        <div class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <UiIcon name="mdi-delete-alert-outline" size="26" />
        </div>
        <h3 class="text-base font-bold text-slate-900">ຢືນຢັນການລຶບພະນັກງານ</h3>
        <p v-if="deleteTarget" class="mt-2 text-sm text-slate-500">
          ທ່ານຕ້ອງການລຶບ <strong>{{ deleteTarget.name }} {{ deleteTarget.last_name }}</strong> ອອກຈາກລະບົບບໍ່?
        </p>
        <div class="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            class="tw-btn-ghost flex-1 border border-slate-200"
            @click="deleteTarget = null"
          >
            ຍົກເລີກ
          </button>
          <button
            type="button"
            class="tw-btn-danger flex-1"
            :disabled="deleting"
            @click="confirmDelete"
          >
            {{ deleting ? 'ກຳລັງລຶບ...' : 'ລຶບຂໍ້ມູນ' }}
          </button>
        </div>
      </div>
    </UiModal>
  </div>
</template>
