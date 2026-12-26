import { Download, Mail, MessageCircleQuestion, Video } from 'lucide-react'
import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api.js'
import { matchLevel, readable } from '../labels.js'
import { downloadReport } from '../pdf.js'
import InviteDialog from './InviteDialog.jsx'
import Modal from './Modal.jsx'
import QuestionsDialog from './QuestionsDialog.jsx'
import VideoInterviewDialog from './VideoInterviewDialog.jsx'

// Une rubrique du CV, masquée si elle est vide
function Section({ title, items, render }) {
  if (items.length === 0) return null
  return (
    <section>
      <h3 className="mb-2 text-lg font-semibold text-wine">{title}</h3>
      <ul className="flex flex-col gap-3">
        {items.map((item, index) => <li key={index}>{render(item)}</li>)}
      </ul>
    </section>
  )
}

export default function ReportDialog({ candidateId, jobTitle, onClose }) {
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')
  const [opened, setOpened] = useState(null) // 'invite', 'video', 'questions' ou null

  useEffect(() => {
    let ignore = false // évite d'afficher une réponse arrivée trop tard
    api.get(`/analysis/${candidateId}`)
      .then((response) => { if (!ignore) setReport(response.data) })
      .catch((err) => { if (!ignore) setError(errorMessage(err)) })
    return () => { ignore = true }
  }, [candidateId])

  async function download() {
    try {
      await downloadReport(report, jobTitle)
    } catch {
      setError("Le PDF n'a pas pu être créé.")
    }
  }

  const analysis = report?.analysis
  const match = report?.match

  return (
    <>
      <Modal title="Rapport du candidat" onClose={onClose} wide>
        {error && <p role="alert" className="alert mb-5">{error}</p>}
        {!report && !error && <p className="text-muted">Chargement du rapport...</p>}

        {report && (
          <div className="flex flex-col gap-7">
            <header className="flex flex-wrap items-center gap-6">
              <div className="grid size-28 shrink-0 place-items-center rounded-full bg-wine text-center text-white">
                <span><strong className="block font-title text-4xl leading-none font-bold">{match.score}</strong>sur 100</span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-3xl font-bold">{analysis.fullName ?? report.cvFileName}</h3>
                <p className="break-words text-muted">{[jobTitle, analysis.email].filter(Boolean).join(', ')}</p>
                <span className="mt-2 inline-block rounded-full bg-rose px-4 py-1 font-semibold text-wine">{matchLevel(match.score)}</span>
              </div>
            </header>

            <div className="flex flex-wrap gap-3">
              <button onClick={() => setOpened('invite')} className="btn-main"><Mail size={18} />Inviter sur place</button>
              <button onClick={() => setOpened('video')} className="btn-main"><Video size={18} />Entretien vidéo</button>
              <button onClick={() => setOpened('questions')} className="btn-soft"><MessageCircleQuestion size={18} />Questions d'entretien</button>
              <button onClick={download} className="btn-soft"><Download size={18} />Télécharger le PDF</button>
            </div>

            <p className="max-w-3xl">{analysis.summary}</p>

            <div className="grid gap-5 md:grid-cols-[3fr_2fr]">
              <section className="rounded-2xl bg-ground p-5">
                <h3 className="mb-3 text-lg font-semibold text-wine">Ce que dit le CV</h3>
                <div className="flex flex-col gap-4">
                  {match.matchedSkills.map((item) => (
                    <div key={item.skill}>
                      <strong className="font-semibold">{item.skill}</strong>
                      <p>
                        {item.evidence
                          ? <mark className="rounded bg-marker box-decoration-clone px-1.5 py-0.5 text-ink">{item.evidence}</mark>
                          : <span className="text-muted">Compétence citée dans le CV.</span>}
                      </p>
                    </div>
                  ))}
                  {match.unprovenSkills.length > 0 && (
                    <div>
                      <strong className="font-semibold">{match.unprovenSkills.join(', ')}</strong>
                      <p className="text-muted">Non démontré dans le CV. À aborder en entretien.</p>
                    </div>
                  )}
                </div>
              </section>

              <section className="rounded-2xl bg-ground p-5">
                <h3 className="mb-3 text-lg font-semibold text-wine">Calcul du score</h3>
                <dl className="flex flex-col gap-4">
                  {match.criteria.map((item) => (
                    <div key={item.name}>
                      <div className="flex justify-between gap-3">
                        <dt>{item.name}</dt>
                        <dd className="font-semibold whitespace-nowrap">{item.points.toLocaleString('fr-FR')} / {item.maxPoints}</dd>
                      </div>
                      <div className="my-1.5 h-2 rounded-full bg-line">
                        <div className="h-2 rounded-full bg-wine" style={{ width: `${(item.points / item.maxPoints) * 100}%` }} />
                      </div>
                      <p className="text-base text-muted">{readable(item.detail)}</p>
                    </div>
                  ))}
                </dl>
              </section>
            </div>

            <div className="grid gap-7 md:grid-cols-2">
              <Section title="Expériences" items={analysis.experiences} render={(item) => (
                <>
                  <strong className="font-semibold">{item.title}</strong>
                  <span className="block text-base text-muted">{[item.company, item.period].filter(Boolean).join(', ')}</span>
                  {item.description && <p>{item.description}</p>}
                </>
              )} />
              <Section title="Projets" items={analysis.projects} render={(item) => (
                <>
                  <strong className="font-semibold">{item.name}</strong>
                  {item.description && <p>{item.description}</p>}
                </>
              )} />
              <Section title="Formation" items={analysis.education} render={(item) => (
                <>
                  <strong className="font-semibold">{item.degree}</strong>
                  <span className="block text-base text-muted">{[item.school, item.year].filter(Boolean).join(', ')}</span>
                </>
              )} />
              <Section title="Points forts" items={analysis.strengths} render={(item) => item} />
            </div>
          </div>
        )}
      </Modal>

      {opened === 'invite' && <InviteDialog report={report} jobTitle={jobTitle} onClose={() => setOpened(null)} />}
      {opened === 'video' && <VideoInterviewDialog candidateId={candidateId} report={report} jobTitle={jobTitle} onClose={() => setOpened(null)} />}
      {opened === 'questions' && <QuestionsDialog candidateId={candidateId} onClose={() => setOpened(null)} />}
    </>
  )
}
