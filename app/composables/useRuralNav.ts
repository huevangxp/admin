export interface RuralProvinceItem {
  id: string | number
  pid?: string | number
  province_title: string
  profile?: string
}

export interface RuralDepartmentItem {
  id: string | number
  pid?: string | number
  title: string
  province_id?: string | number
}

export interface RuralOfficeItem {
  id: string | number
  title: string
  office_title?: string
}

export function useRuralNav() {
  const api = useApi()

  const provinces = useState<RuralProvinceItem[]>('rural-nav-provinces', () => [])
  const departments = useState<RuralDepartmentItem[]>('rural-nav-departments', () => [])
  const loadingProvinces = useState<boolean>('rural-nav-loading-provinces', () => false)
  const loadingDepartments = useState<boolean>('rural-nav-loading-departments', () => false)

  const selectedProvince = useState<RuralProvinceItem | null>('rural-nav-selected-province', () => null)
  const selectedDepartment = useState<RuralDepartmentItem | null>('rural-nav-selected-department', () => null)
  const selectedOffice = useState<RuralOfficeItem | null>('rural-nav-selected-office', () => null)

  async function loadProvinces(force = false) {
    if (provinces.value.length > 0 && !force) return provinces.value
    loadingProvinces.value = true
    try {
      const res = await api.get<any>('/province')
      const rows = Array.isArray(res) ? res : (Array.isArray(res?.rows) ? res.rows : [])
      provinces.value = rows
    }
    catch (err) {
      console.error(err)
    }
    finally {
      loadingProvinces.value = false
    }
    return provinces.value
  }

  async function loadDepartments(provinceId: string | number) {
    if (!provinceId) {
      departments.value = []
      return []
    }
    loadingDepartments.value = true
    try {
      const res = await api.get<any>(`/rarul_department/${provinceId}`)
      const rows = Array.isArray(res) ? res : (Array.isArray(res?.rows) ? res.rows : [])
      departments.value = rows
    }
    catch (err) {
      console.error(err)
      departments.value = []
    }
    finally {
      loadingDepartments.value = false
    }
    return departments.value
  }

  async function selectProvince(province: RuralProvinceItem | null) {
    const changed = String(selectedProvince.value?.id ?? '') !== String(province?.id ?? '')
    selectedProvince.value = province
    if (changed) {
      selectedDepartment.value = null
      selectedOffice.value = null
      if (province?.id) {
        await loadDepartments(province.id)
      }
      else {
        departments.value = []
      }
    }
  }

  async function selectProvinceById(provinceId: string | number) {
    if (!provinceId) return
    if (provinces.value.length === 0) {
      await loadProvinces()
    }
    const found = provinces.value.find(p => String(p.id) === String(provinceId) || String(p.pid) === String(provinceId))
    if (found) {
      await selectProvince(found)
    }
    else {
      await loadDepartments(provinceId)
    }
  }

  function selectDepartment(dept: RuralDepartmentItem | null) {
    const changed = String(selectedDepartment.value?.id ?? '') !== String(dept?.id ?? '')
    selectedDepartment.value = dept
    if (changed) {
      selectedOffice.value = null
    }
  }

  function selectOffice(office: RuralOfficeItem | null) {
    selectedOffice.value = office
  }

  return {
    provinces,
    departments,
    loadingProvinces,
    loadingDepartments,
    selectedProvince,
    selectedDepartment,
    selectedOffice,
    loadProvinces,
    loadDepartments,
    selectProvince,
    selectProvinceById,
    selectDepartment,
    selectOffice,
  }
}
