export default defineNuxtRouteMiddleware((to) => {
  if (to.path === '/login') return

  const token = useCookie<string | null>('token')
  if (!token.value) {
    return navigateTo('/login')
  }
})
