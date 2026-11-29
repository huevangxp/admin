export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface ToastState {
  show: boolean
  message: string
  color: ToastType
  timeout: number
}

export function useToast() {
  const state = useState<ToastState>('app-toast', () => ({
    show: false,
    message: '',
    color: 'info',
    timeout: 3000,
  }))

  function notify(message: unknown, color: ToastType = 'info', timeout = 3000) {
    state.value = {
      show: true,
      message: typeof message === 'string' ? message : String(message ?? ''),
      color,
      timeout,
    }
  }

  return {
    state,
    success: (message: unknown, timeout = 3000) => notify(message, 'success', timeout),
    error: (message: unknown, timeout = 3000) => notify(message, 'error', timeout),
    info: (message: unknown, timeout = 3000) => notify(message, 'info', timeout),
    warning: (message: unknown, timeout = 3000) => notify(message, 'warning', timeout),
    close: () => {
      state.value.show = false
    },
  }
}
