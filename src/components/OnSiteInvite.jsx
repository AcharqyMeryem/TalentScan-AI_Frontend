import { Mail } from 'lucide-react'
import { useState } from 'react'
import { formatDate, nowForInput } from '../dates.js'

// À adapter à votre équipe
const COMPANY = 'TalentScan'
const RECRUITER = "L'équipe de recrutement"

// Prépare le message et ouvre la messagerie. Rien n'est envoyé sans le recruteur.
export default function OnSiteInvite({ analysis, jobTitle }) {
  const [email, setEmail] = useState(analysis.email ?? '')
  const [date, setDate] = useState('')
  const [place, setPlace] = useState('')
  const [minDate] = useState(nowForInput)

  const subject = `${COMPANY} : entretien pour le poste de ${jobTitle}`
  const message = [
    `Bonjour ${analysis.fullName ?? ''}`.trim() + ',',
    `Nous avons étudié votre CV pour le poste de ${jobTitle} et nous aimerions vous rencontrer pour parler de votre parcours.`,
    `Date : ${date ? formatDate(date) : '[date à choisir]'}\nLieu : ${place.trim() || '[lieu à préciser]'}`,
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
    <form onSubmit={openMail} className="flex flex-col gap-4">
      <label className="font-semibold">
        E-mail du candidat
        <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="field" />
      </label>
      <label className="font-semibold">
        Date et heure
        <input type="datetime-local" required min={minDate} value={date} onChange={(event) => setDate(event.target.value)} className="field" />
      </label>
      <label className="font-semibold">
        Lieu
        <input required placeholder="Adresse du bureau" value={place} onChange={(event) => setPlace(event.target.value)} className="field" />
      </label>
      <div>
        <h3 className="font-semibold">Aperçu du message</h3>
        <p className="mt-1.5 max-h-64 overflow-y-auto rounded-xl bg-ciel p-3.5 break-words whitespace-pre-line" tabIndex="0">{message}</p>
      </div>
      <p className="text-sm text-muted">Le message s'ouvre dans votre messagerie. Vous le relisez, puis vous l'envoyez.</p>
      <button value="gmail" className="btn-main"><Mail size={18} />Ouvrir dans Gmail</button>
      <button value="mail" className="btn-soft">Autre messagerie</button>
    </form>
  )
}
