import type { UploadResponse } from '~/types'

export const useMinistryStore = defineStore('ministry', () => {
  const ministry = ref<any>({})
  const loading = ref(false)
  const api = useApi()

  async function createMinistry(data: { profile: File; ministry_title: string }) {
    loading.value = true
    const formData = new FormData()
    formData.append('file', data.profile)
    const title = data.ministry_title
    try {
      const uploadRes = await api.post<UploadResponse>('upload', formData)
      const image = uploadRes?.url
      if (image) {
        await api.post('/ministry', { profile: image, ministry_title: title })
      }
    }
    catch (err) {
      console.error(err)
    }
    finally {
      loading.value = false
    }
  }

  async function getMinistry() {
    loading.value = true
    try {
      ministry.value = await api.get<any>('/ministryData')
    }
    finally {
      loading.value = false
    }
  }

  async function deleteMinistry(id: string | number) {
    loading.value = true
    try {
      await api.delete(`/ministry/${id}`)
    }
    catch (err) {
      console.error(err)
    }
    finally {
      loading.value = false
    }
  }

  return {
    ministry,
    loading,
    createMinistry,
    getMinistry,
    deleteMinistry,
  }
})
