import { CheckCircle2, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export default function ToastContainer() {
  const { toasts, dismissToast } = useStore()

  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-5 z-40 flex max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-fade-up pointer-events-auto flex items-center gap-2.5 rounded-xl border border-[#3a332d] bg-[var(--color-ink)] px-4 py-3 text-xs font-medium text-[var(--color-cream)] shadow-xl sm:text-sm"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-brass)]" />
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss"
            className="cursor-pointer rounded p-0.5 text-[#a79f95] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  )
}
