import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

// Fenêtre par-dessus la page
export default function Modal({ title, text, onClose, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      aria-label={title}
      className="m-auto max-h-[94vh] w-[94vw] max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 text-ink backdrop:bg-[#8fb4f5]/60 sm:p-7"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl">{title}</h2>
          <p className="text-muted">{text}</p>
        </div>
        <button onClick={onClose} aria-label="Fermer" className="grid size-11 shrink-0 place-items-center rounded-full bg-ciel hover:bg-line">
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  )
}
