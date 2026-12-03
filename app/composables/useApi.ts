type ApiFetchOptions = Omit<NonNullable<Parameters<typeof $fetch>[1]>, 'baseURL' | 'headers'> & {
  headers?: Record<string, string>
}

export function useApi() {
  const config = useRuntimeConfig()
  const toast = useToast()

  const request = async <T = any>(
    url: string,
    options: ApiFetchOptions = {},
  ): Promise<T> => {
    const token = useCookie<string | null>('token')
    const headers: Record<string, string> = {
      ...(options.headers || {}),
    }

    if (token.value) {
      headers.Authorization = `HVXP ${token.value}`
    }

    try {
      return await $fetch<T>(url, {
        ...options,
        baseURL: config.public.api,
        headers,
      })
    }
    catch (err: any) {
      const status = err?.response?.status ?? err?.statusCode
      if (status === 404) {
        toast.error(err?.data?.message || err?.message || 'Not found')
      }
      if (status === 401 || status === 403) {
        useAuthStore().clearSessionCookies()
        await navigateTo('/login')
      }
      throw err
    }
  }

  return {
    request,
    get: <T = any>(url: string, options?: ApiFetchOptions) =>
      request<T>(url, { ...options, method: 'GET' }),
    post: <T = any>(url: string, body?: any, options?: ApiFetchOptions) =>
      request<T>(url, { ...options, method: 'POST', body }),
    put: <T = any>(url: string, body?: any, options?: ApiFetchOptions) =>
      request<T>(url, { ...options, method: 'PUT', body }),
    patch: <T = any>(url: string, body?: any, options?: ApiFetchOptions) =>
      request<T>(url, { ...options, method: 'PATCH', body }),
    delete: <T = any>(url: string, options?: ApiFetchOptions) =>
      request<T>(url, { ...options, method: 'DELETE' }),
  }
}
