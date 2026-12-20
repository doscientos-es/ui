export type ToastVariant = 'default' | 'success' | 'error' | 'warning' | 'info'
export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'
export type ToastAction = { label: string; onPress: () => void }
export type ToastOptions = {
  title: string
  description?: string
  variant?: ToastVariant
  duration?: number
  position?: ToastPosition
  action?: ToastAction
}
export type ToastData = ToastOptions & { id: string; state: 'open' | 'closing' }
