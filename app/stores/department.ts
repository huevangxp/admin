export const useDepartmentStore = defineStore('department', () => {
  const department = ref<any>({})
  const departmentDO = ref<any>({})
  const loading = ref(false)
  const api = useApi()

  async function createDepartmentDO(data: Record<string, any>) {
    loading.value = true
    try {
      await api.post('/department-organization', data)
    }
    catch (err) {
      console.error(err)
    }
    finally {
      loading.value = false
    }
  }

  async function getDepartment(id: string | number) {
    loading.value = true
    try {
      const res = await api.get<any>(`/department/${id}`)
      department.value = res
      return res
    }
    catch {
      return []
    }
    finally {
      loading.value = false
    }
  }

  async function createDepartment(data: Record<string, any>) {
    await api.post('/department', data)
  }

  async function getDepartmentDO(id: string | number) {
    loading.value = true
    try {
      const res = await api.get<any>(`/department-organizations/${id}`)
      departmentDO.value = res
    }
    catch (err) {
      console.error(err)
    }
    finally {
      loading.value = false
    }
  }

  return {
    department,
    departmentDO,
    loading,
    createDepartmentDO,
    getDepartment,
    createDepartment,
    getDepartmentDO,
  }
})
