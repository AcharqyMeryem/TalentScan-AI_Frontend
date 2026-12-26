import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

// Fenêtre par-dessus la page. Avec "wide", elle est plus large et n'affiche pas son titre :
// le rapport dessine le sien.
export default function Modal({ title, text, onClose, wide = false, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const closeButton = (
    <button onClick={onClose} aria-label="Fermer" className="grid size-11 shrink-0 place-items-center rounded-md bg-soft text-ink hover:bg-line">
      <X size={20} />
    </button>
  )

  return (
    <dialog
      ref={ref}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      aria-label={title}
      className={`m-auto max-h-[94vh] w-[94vw] overflow-y-auto rounded-xl bg-white text-ink backdrop:bg-black/65 ${wide ? 'max-w-6xl' : 'max-w-4xl'}`}
    >
      {wide ? (
        <>
          <div className="sticky top-0 z-10 h-0"><div className="absolute top-5 right-5">{closeButton}</div></div>
          {children}
        </>
      ) : (
        <div className="p-5 sm:p-7">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl">{title}</h2>
              <p className="text-muted">{text}</p>
            </div>
            {closeButton}
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}
