import type { UploadResponse } from '~/types'

export const useProvinceStore = defineStore('province', () => {
  const province = ref<any>({})
  const department = ref<any>({})
  const loading = ref(false)
  const address = ref<any[]>([])
  const api = useApi()

  async function getProvince() {
    province.value = await api.get<any>('/province')
  }

  async function getAllProvince() {
    address.value = await api.get<any[]>('/address/province')
  }

  async function createProvince(data: { profile: File; province: string }) {
    loading.value = true
    const formData = new FormData()
    formData.append('file', data.profile)
    const province_title = data.province
    try {
      const uploadRes = await api.post<UploadResponse>('upload', formData)
      const image = uploadRes?.url
      if (image) {
        await api.post('/province', { profile: image, province_title })
      }
    }
    catch (err) {
      console.error(err)
    }
    finally {
      loading.value = false
    }
  }

  async function getDepartment() {
    try {
      department.value = await api.get<any>('/rarul_department')
    }
    catch (err) {
      console.error(err)
    }
  }

  return {
    province,
    department,
    loading,
    address,
    getProvince,
    getAllProvince,
    createProvince,
    getDepartment,
  }
})
