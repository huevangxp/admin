import type { UploadResponse } from '~/types'

export const useUserStore = defineStore('user', () => {
  const loading = ref(false)
  const admin = ref<any>({})
  const api = useApi()

  async function getAdmin() {
    admin.value = await api.get<any>('/users')
  }

  async function createAdmin(data: Record<string, any>) {
    loading.value = true
    try {
      const formData = new FormData()
      formData.append('file', data.images)
      const uploadRes = await api.post<UploadResponse>('upload', formData)
      const image = uploadRes?.url
      if (image) {
        const userData = {
          name: data.name,
          lastName: data.lastName,
          profile: image,
          phone: data.phone,
          email: data.email,
          status: data.status,
          role: data.role,
          position: data.position,
          password: data.password,
        }
        await api.post('/user', userData)
      }
    }
    catch (err) {
      console.error(err)
    }
    finally {
      loading.value = false
    }
  }

  async function deleteUser(id: string | number) {
    try {
      await api.delete(`/user/${id}`)
    }
    catch (err) {
      console.error(err)
    }
  }

  return {
    loading,
    admin,
    getAdmin,
    createAdmin,
    deleteUser,
  }
})
