import { useState } from 'react'
import Modal from './Modal.jsx'

// À adapter à votre équipe
const COMPANY = 'TalentScan'
const RECRUITER = "L'équipe de recrutement"

// Date minimale du calendrier : maintenant, au format attendu par le champ
function nowForInput() {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 16)
}

function formatDate(value) {
  if (!value) return '[date à choisir]'
  const date = new Date(value)
  const day = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const time = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  return `${day} à ${time}`
}

export default function InviteDialog({ report, jobTitle, onClose }) {
  const { analysis } = report
  const [email, setEmail] = useState(analysis.email ?? '')
  const [date, setDate] = useState('')
  const [place, setPlace] = useState('')
  const [minDate] = useState(nowForInput)

  const subject = `${COMPANY} : entretien pour le poste de ${jobTitle}`
  const message = [
    `Bonjour ${analysis.fullName ?? ''}`.trim() + ',',
    `Nous avons étudié votre CV pour le poste de ${jobTitle} et nous aimerions vous rencontrer pour parler de votre parcours.`,
    `Date : ${formatDate(date)}\nLieu : ${place.trim() || '[lieu à préciser]'}`,
    'Cette date vous convient-elle ? Répondez simplement à cet e-mail pour confirmer ou proposer un autre moment.',
    `Cordialement,\n${RECRUITER}\n${COMPANY}`,
  ].join('\n\n')

  function openMail(event) {
    event.preventDefault()
    const to = encodeURIComponent(email.trim())
    const su = encodeURIComponent(subject)
    const body = encodeURIComponent(message.replaceAll('\n', '\r\n'))

    if (event.nativeEvent.submitter?.value === 'mail') {
      window.location.href = `mailto:${to}?subject=${su}&body=${body}`
    } else {
      window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${su}&body=${body}`, '_blank', 'noopener')
    }
  }

  return (
    <Modal title={`Inviter ${analysis.fullName ?? 'le candidat'}`} onClose={onClose}>
      <form onSubmit={openMail} className="flex flex-col gap-4">
        <label className="font-semibold">
          E-mail du candidat
          <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="field" />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="font-semibold">
            Date et heure
            <input type="datetime-local" required min={minDate} value={date} onChange={(event) => setDate(event.target.value)} className="field" />
          </label>
          <label className="font-semibold">
            Lieu
            <input required placeholder="Adresse du bureau" value={place} onChange={(event) => setPlace(event.target.value)} className="field" />
          </label>
        </div>

        <div>
          <h3 className="font-semibold">Aperçu du message</h3>
          <p className="mt-1 rounded-lg bg-ground p-4 text-base whitespace-pre-line">{message}</p>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button value="gmail" className="btn-main">Ouvrir dans Gmail</button>
          <button value="mail" className="btn-soft">Autre messagerie</button>
        </div>
        <p className="text-center text-base text-muted">Le message s'ouvre dans votre messagerie. Rien n'est envoyé sans vous.</p>
      </form>
    </Modal>
  )
}
