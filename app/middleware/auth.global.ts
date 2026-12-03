export default defineNuxtRouteMiddleware((to) => {
  if (to.path === '/login') return

  const token = useCookie<string | null>('token')
  if (!token.value) {
    return navigateTo('/login')
  }

  const role = useCookie<string | null>('role').value
  const path = to.path.replace(/\/+$/, '') || '/'

  const isSuperAdminOnly =
    path.startsWith('/dashboard')
    || path.startsWith('/createAdmin')
    || path === '/ministry'
    || path === '/ministry/equivalent'

  if (isSuperAdminOnly && role !== 'super_admin') {
    return navigateTo('/')
  }

  const isRuralDirectory = path === '/rural' || path === '/rural/sector' || path === '/rural/city'
  if (isRuralDirectory && role !== 'super_admin' && role !== 'rural_admin') {
    return navigateTo('/')
  }
})
