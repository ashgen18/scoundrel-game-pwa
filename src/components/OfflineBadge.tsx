import { useOnlineStatus } from '../hooks/useOnlineStatus'

export function OfflineBadge() {
  const online = useOnlineStatus()
  if (online) return null

  return (
    <div className="offline-badge" role="status" aria-live="polite">
      Offline — game still runs from cache
    </div>
  )
}
