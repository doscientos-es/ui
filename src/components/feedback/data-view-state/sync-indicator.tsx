import { CloudOff, LoaderCircle, Check, AlertCircle } from 'lucide-react'
import { useSyncExternalStore } from 'react'

import { useUiLocale } from '../../../foundations/ui-messages/ui-messages'

function subscribe(update: () => void) {
  window.addEventListener('online', update)
  window.addEventListener('offline', update)
  return () => {
    window.removeEventListener('online', update)
    window.removeEventListener('offline', update)
  }
}
export function SyncIndicator({
  status = 'idle',
  online,
  showSynced = false,
}: {
  status?: 'idle' | 'pending' | 'syncing' | 'synced' | 'error'
  online?: boolean
  showSynced?: boolean
}) {
  const connected = useSyncExternalStore(
    subscribe,
    () => navigator.onLine !== false,
    () => true,
  )
  const { labels } = useUiLocale()
  const state = (online ?? connected) ? status : 'offline'
  if (state === 'idle' || (state === 'synced' && !showSynced)) return null
  const Icon =
    state === 'offline'
      ? CloudOff
      : state === 'syncing'
        ? LoaderCircle
        : state === 'synced'
          ? Check
          : AlertCircle
  return (
    <output data-slot="sync-indicator" className="inline-flex items-center gap-1.5 text-xs">
      <Icon
        aria-hidden="true"
        className={state === 'syncing' ? 'size-4 motion-safe:animate-spin' : 'size-4'}
      />
      {labels[state === 'pending' ? 'unsaved' : state]}
    </output>
  )
}
