import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

// Fenêtre par-dessus la page, réutilisée par le rapport, l'invitation et les questions
export default function Modal({ title, onClose, wide = false, children }) {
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
      className={`m-auto max-h-[92vh] w-[94vw] overflow-y-auto rounded-2xl bg-white text-ink backdrop:bg-wine-dark/50 ${wide ? 'max-w-5xl' : 'max-w-3xl'}`}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-white px-6 py-3">
        <h2 className="text-xl font-bold text-wine">{title}</h2>
        <button onClick={onClose} aria-label="Fermer" className="rounded-lg p-2.5 text-muted hover:bg-rose">
          <X size={22} />
        </button>
      </div>
      <div className="p-6">{children}</div>
    </dialog>
  )
}
