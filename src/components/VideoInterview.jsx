import { CalendarClock, CalendarX, RefreshCw, Video } from 'lucide-react'
import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api.js'
import { formatDate, nowForInput } from '../dates.js'
import InterviewStatus from './InterviewStatus.jsx'

// onChanged prévient la page qu'un entretien a été créé, déplacé ou annulé
export default function VideoInterview({ candidateId, analysis, jobTitle, onChanged }) {
  const url = `/candidates/${candidateId}/video-interview`

  const [interview, setInterview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [minDate] = useState(nowForInput)
  const [form, setForm] = useState({
    email: analysis.email ?? '',
    meetingDate: '',
    durationMinutes: 45,
    message: [
      `Bonjour ${analysis.fullName ?? ''}`.trim() + ',',
      `Nous avons le plaisir de vous inviter à un entretien vidéo concernant votre candidature au poste de ${jobTitle}.`,
      'Merci de confirmer votre disponibilité avec les boutons de cette invitation.',
      "Cordialement,\nL'équipe de recrutement TalentScan AI",
    ].join('\n\n'),
  })

  useEffect(() => {
    let ignore = false
    api.get(`/candidates/${candidateId}/video-interview`)
      .then((response) => { if (!ignore) setInterview(response.data) })
      .catch((err) => {
        // 404 = aucun entretien planifié, ce n'est pas une erreur
        if (!ignore && err.response?.status !== 404) setError(errorMessage(err))
      })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [candidateId])

  // Lance une action en gérant l'attente et les erreurs
  async function run(action) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await action()
      onChanged()
    } catch (err) {
      const details = Object.values(err.response?.data?.errors ?? {})
      setError(details.length > 0 ? details.join('. ') : errorMessage(err))
    }
    setBusy(false)
  }

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function submit(event) {
    event.preventDefault()
    const data = { ...form, durationMinutes: Number(form.durationMinutes) }
    run(async () => {
      const response = interview ? await api.put(url, data) : await api.post(url, data)
      setInterview(response.data)
      setEditing(false)
      setNotice(interview ? 'Nouvelle date envoyée au candidat.' : 'Réunion créée. Google a envoyé l\'invitation au candidat.')
    })
  }

  function reschedule() {
    setForm({
      ...form,
      email: interview.candidateEmail,
      meetingDate: interview.meetingDate.slice(0, 16),
      durationMinutes: interview.durationMinutes,
    })
    setNotice('')
    setEditing(true)
  }

  // Relit la réponse du candidat dans Google Agenda
  function refresh() {
    run(async () => {
      const response = await api.post('/video-interviews/sync')
      const updated = response.data.find((item) => item.candidateId === interview.candidateId)
      if (updated) {
        setInterview(updated)
        setNotice('Réponse à jour.')
      } else if (new Date(interview.meetingDate) > new Date()) {
        setInterview(null)
        setNotice('Cette réunion a été supprimée dans Google Agenda.')
      }
    })
  }

  function cancel() {
    if (!window.confirm('Annuler cet entretien ? Google préviendra le candidat.')) return
    run(async () => {
      await api.delete(url)
      setInterview(null)
      setNotice('Entretien annulé.')
    })
  }

  if (loading) return <p className="text-muted">Chargement...</p>

  return (
    <>
      {error && <p role="alert" className="alert mb-4">{error}</p>}
      {notice && <p role="status" className="notice mb-4">{notice}</p>}

      {interview && !editing && (
        <>
          <InterviewStatus status={interview.status} />
          <p className="mt-2 text-xl font-bold first-letter:uppercase">{formatDate(interview.meetingDate)}</p>
          <p className="break-words text-muted">{interview.durationMinutes} minutes avec {interview.candidateEmail}</p>
          {interview.candidateComment && <p className="mt-3">Note du candidat : {interview.candidateComment}</p>}

          <div className="mt-5 flex flex-col gap-2.5">
            <a href={interview.meetingLink} target="_blank" rel="noreferrer" className="btn-main"><Video size={18} />Rejoindre Google Meet</a>
            <button onClick={refresh} disabled={busy} className="btn-soft"><RefreshCw size={18} />Actualiser la réponse</button>
            <button onClick={reschedule} disabled={busy} className="btn-soft"><CalendarClock size={18} />Changer la date</button>
            <button onClick={cancel} disabled={busy} className="btn-soft"><CalendarX size={18} />Annuler l'entretien</button>
          </div>
        </>
      )}

      {(!interview || editing) && (
        <form onSubmit={submit} className="flex flex-col gap-4">
          <label className="font-semibold">
            E-mail du candidat
            <input name="email" type="email" required value={form.email} onChange={change} className="field" />
          </label>
          <label className="font-semibold">
            Date et heure
            <input name="meetingDate" type="datetime-local" required min={minDate} value={form.meetingDate} onChange={change} className="field" />
          </label>
          <label className="font-semibold">
            Durée
            <select name="durationMinutes" value={form.durationMinutes} onChange={change} className="field">
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="60">1 heure</option>
              <option value="90">1 h 30</option>
            </select>
          </label>
          <label className="font-semibold">
            Message
            <textarea name="message" rows="7" required maxLength="2000" value={form.message} onChange={change} className="field" />
          </label>
          <p className="text-sm text-muted">Google crée la réunion et envoie l'invitation, avec le lien Meet et les boutons de réponse.</p>
          <button disabled={busy} className="btn-main">
            <Video size={18} />
            {busy ? 'Envoi en cours...' : interview ? 'Envoyer la nouvelle date' : 'Créer la réunion et inviter'}
          </button>
          {editing && <button type="button" onClick={() => setEditing(false)} disabled={busy} className="btn-soft">Retour</button>}
        </form>
      )}
    </>
  )
}
