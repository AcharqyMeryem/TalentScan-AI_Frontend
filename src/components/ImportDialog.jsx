import { FileText, FileUp, X } from 'lucide-react'
import { useState } from 'react'
import { errorMessage } from '../api.js'
import Modal from './Modal.jsx'

const MAX_SIZE = 5 * 1024 * 1024 // 5 Mo, comme le backend

// onImport envoie les fichiers au backend. La fenêtre se ferme si l'envoi réussit.
export default function ImportDialog({ jobTitle, onImport, onClose }) {
  const [files, setFiles] = useState([])
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function addFiles(list) {
    const added = [...list]
    const tooBig = added.filter((file) => file.size > MAX_SIZE)
    setError(tooBig.length > 0 ? `Fichier de plus de 5 Mo ignoré : ${tooBig.map((file) => file.name).join(', ')}` : '')
    setFiles((current) => [...current, ...added.filter((file) => file.size <= MAX_SIZE)])
  }

  async function send() {
    setBusy(true)
    setError('')
    try {
      await onImport(files)
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Modal title="Ajouter des CV" text={`Pour l'offre ${jobTitle}`} onClose={() => { if (!busy) onClose() }}>
      <label
        onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => { event.preventDefault(); setDragging(false); if (!busy) addFiles(event.dataTransfer.files) }}
        className={`flex cursor-pointer flex-col items-center rounded-3xl border-2 border-dashed border-bleu px-6 py-10 text-center transition-colors focus-within:outline-3 focus-within:outline-bleu ${dragging ? 'bg-line' : 'bg-ciel/60 hover:bg-ciel'}`}
      >
        <FileUp size={42} className="text-bleu" />
        <strong className="mt-3 text-lg">Glissez vos fichiers ici ou cliquez pour les choisir</strong>
        <span className="text-muted">PDF, 5 Mo maximum par CV</span>
        <input
          type="file"
          accept="application/pdf"
          multiple
          disabled={busy}
          onChange={(event) => { addFiles(event.target.files); event.target.value = '' }}
          className="sr-only"
        />
      </label>

      <ul className="mt-3">
        {files.map((file, index) => (
          <li key={index} className="flex items-center gap-3 border-b border-line py-1">
            <FileText size={20} className="shrink-0 text-bleu" />
            <span className="min-w-0 flex-1 truncate">{file.name}</span>
            <button onClick={() => setFiles(files.filter((_, i) => i !== index))} disabled={busy} aria-label={`Retirer ${file.name}`} className="grid size-11 place-items-center rounded-full hover:bg-ciel">
              <X size={18} />
            </button>
          </li>
        ))}
      </ul>

      {error && <p role="alert" className="alert mt-4">{error}</p>}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xs text-sm text-muted">Le texte des CV est envoyé à Google Gemini. Utilisez des CV fictifs pour vos essais.</p>
        <button onClick={send} disabled={busy || files.length === 0} className="btn-main">
          {busy ? 'Envoi en cours...' : files.length > 1 ? `Importer et analyser ${files.length} CV` : 'Importer et analyser'}
        </button>
      </div>
    </Modal>
  )
}
