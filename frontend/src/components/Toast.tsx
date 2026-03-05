import { useEffect } from 'react'

export function Toast({
  message,
  onClose,
}: {
  message: string | null
  onClose: () => void
}) {
  useEffect(() => {
    if (!message) return
    const t = setTimeout(onClose, 2200)
    return () => clearTimeout(t)
  }, [message, onClose])

  if (!message) return null

  return (
    <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2">
      <div className="rounded-2xl bg-zinc-900 px-4 py-2 text-sm text-white shadow-lg ring-1 ring-white/10 dark:bg-zinc-800">
        {message}
      </div>
    </div>
  )
}