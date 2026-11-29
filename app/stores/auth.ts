import type { LoginCredentials } from '~/types'

export const useAuthStore = defineStore('auth', () => {
  const loading = ref(false)
  const api = useApi()
  const toast = useToast()

  function setSessionCookies(token: string, data: Record<string, any>, useUsername = false) {
    useCookie('name').value = useUsername ? data.username : data.name
    useCookie('userId').value = String(data.id ?? '')
    useCookie('role').value = data.role ?? ''
    useCookie('profile').value = data.profile ?? ''
    useCookie('title').value = data.title ?? ''
    useCookie('token').value = token
    useCookie('pid').value = String(data.pid ?? '')
    useCookie('province_title').value = data.province_title ?? ''
  }

  function clearSessionCookies() {
    const keys = [
      'name',
      'lastName',
      'phone',
      'role',
      'userId',
      'email',
      'profile',
      'title',
      'token',
      'pid',
      'province_title',
    ]
    for (const key of keys) {
      useCookie(key).value = null
    }
  }

  async function isLogin(user: LoginCredentials) {
    loading.value = true
    try {
      const res = await api.post<any>('/login', user)

      if (res?.message === 'not_super_admin') {
        try {
          const ministryRes = await api.post<any>('/signIn-ministry', user)

          if (ministryRes?.message === 'this_user_not_found') {
            const adminToken = await api.post<string>('/admin-signin', {
              username: user.user_name,
              password: user.password,
            })
            const data = decodeJwtPayload(adminToken)
            setSessionCookies(adminToken, data, true)

            if (data.role === 'ministry_admin') {
              await navigateTo(`/ministry/department/${data.id}`)
            }
            else {
              await navigateTo(`/rural/department/departmentType/data?id=${data.id}&pid=${data.pid}`)
            }
            return
          }

          const token = ministryRes.token as string
          const data = decodeJwtPayload(token)
          setSessionCookies(token, data, false)

          if (data.role === 'ministry_admin') {
            await navigateTo(`/ministry/department/${data.id}`)
          }
          else {
            await navigateTo(`/rural/department/departmentType/data?id=${data.id}&pid=${data.pid}`)
          }
          return
        }
        catch {
          toast.error('ຊື່ ແລະ ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ')
          return
        }
      }

      if (res?.token) {
        const token = res.token as string
        const data = decodeJwtPayload(token)
        useCookie('token').value = token

        if (data?.role === 'super_admin') {
          useCookie('name').value = data.name ?? ''
          useCookie('lastName').value = data.lastName ?? ''
          useCookie('phone').value = data.phone ?? ''
          useCookie('role').value = data.role ?? ''
          useCookie('userId').value = String(data.id ?? '')
          useCookie('email').value = data.email ?? ''
          useCookie('profile').value = data.profile ?? ''

          await navigateTo('/')
        }
      }
    }
    catch {
      toast.error('ຊື່ ແລະ ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ')
    }
    finally {
      loading.value = false
    }
  }

  return {
    loading,
    isLogin,
    clearSessionCookies,
  }
})
