import { Download, Mail, MessageCircleQuestionMark, Video } from 'lucide-react'
import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api.js'
import { matchLevel, readable } from '../labels.js'
import { downloadReport } from '../pdf.js'
import InviteDialog from './InviteDialog.jsx'
import Modal from './Modal.jsx'
import QuestionsDialog from './QuestionsDialog.jsx'
import ScoreRing from './ScoreRing.jsx'
import VideoInterviewDialog from './VideoInterviewDialog.jsx'

// Une rubrique du CV, masquée si elle est vide
function Section({ title, items, render }) {
  if (items.length === 0) return null
  return (
    <section className="section">
      <h3 className="mb-2">{title}</h3>
      <ul className="flex flex-col gap-3">
        {items.map((item, index) => <li key={index}>{render(item)}</li>)}
      </ul>
    </section>
  )
}

// "start" ouvre directement une fenêtre, par exemple "video" depuis le tableau de bord
export default function ReportDialog({ candidateId, jobTitle, onClose, start = null }) {
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')
  const [opened, setOpened] = useState(start) // 'invite', 'video', 'questions' ou null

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
        {!report && (
          <div className="p-7 pr-20">
            {error ? <p role="alert" className="alert">{error}</p> : <p className="text-muted">Chargement du rapport...</p>}
          </div>
        )}

        {report && (
          <div className="grid lg:grid-cols-[21rem_minmax(0,1fr)]">
            {/* À gauche, sur fond noir : le score et son calcul */}
            <section aria-label="Score" className="bg-noir p-7 text-white">
              <ScoreRing score={match.score} />
              <p className="mt-3 text-center font-semibold">{matchLevel(match.score)}</p>
              <dl className="mt-6 flex flex-col gap-4">
                {match.criteria.map((item) => (
                  <div key={item.name}>
                    <div className="flex justify-between gap-3">
                      <dt>{item.name}</dt>
                      <dd className="font-bold whitespace-nowrap">{item.points.toLocaleString('fr-FR')} / {item.maxPoints}</dd>
                    </div>
                    <div className="my-1.5 h-2 overflow-hidden rounded-full bg-[#3a3a3a]">
                      <div className="h-full bg-rouge-vif" style={{ width: `${(item.points / item.maxPoints) * 100}%` }} />
                    </div>
                    <p className="text-pale">{readable(item.detail)}</p>
                  </div>
                ))}
              </dl>
            </section>

            {/* À droite : le candidat, les actions et les preuves */}
            <div className="flex min-w-0 flex-col gap-6 p-7">
              <header className="pr-14">
                <h2 className="text-3xl font-extrabold">{analysis.fullName ?? report.cvFileName}</h2>
                <p className="break-words text-muted">{[jobTitle, analysis.email].filter(Boolean).join(', ')}</p>
              </header>

              <div className="flex flex-wrap gap-2.5">
                <button onClick={() => setOpened('video')} className="btn-main"><Video size={18} />Entretien vidéo</button>
                <button onClick={() => setOpened('invite')} className="btn-black"><Mail size={18} />Inviter sur place</button>
                <button onClick={() => setOpened('questions')} className="btn-soft"><MessageCircleQuestionMark size={18} />Questions</button>
                <button onClick={download} className="btn-soft"><Download size={18} />PDF</button>
              </div>

              {error && <p role="alert" className="alert">{error}</p>}
              <p>{analysis.summary}</p>

              <section className="section">
                <h2 className="mb-2">Ce que dit le CV</h2>
                <dl>
                  {match.matchedSkills.map((item) => (
                    <div key={item.skill} className="grid gap-x-4 border-t border-line py-2.5 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
                      <dt className="font-bold">{item.skill}</dt>
                      <dd>
                        {item.evidence
                          ? <mark className="rounded-sm bg-proof box-decoration-clone px-1.5 py-0.5 text-ink">{item.evidence}</mark>
                          : <span className="text-muted">Compétence citée dans le CV.</span>}
                      </dd>
                    </div>
                  ))}
                  {match.unprovenSkills.length > 0 && (
                    <div className="grid gap-x-4 border-t border-line py-2.5 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
                      <dt className="font-bold">Non démontré</dt>
                      <dd>
                        {match.unprovenSkills.map((skill) => (
                          <span key={skill} className="mr-1.5 mb-1.5 inline-block rounded-md border border-[#8a8a8a] px-2.5 py-0.5">{skill}</span>
                        ))}
                        <span className="block text-muted">À aborder en entretien.</span>
                      </dd>
                    </div>
                  )}
                </dl>
              </section>

              <div className="grid gap-x-7 gap-y-6 md:grid-cols-2">
                <Section title="Expériences" items={analysis.experiences} render={(item) => (
                  <>
                    <strong>{item.title}</strong>
                    <span className="block text-muted">{[item.company, item.period].filter(Boolean).join(', ')}</span>
                    {item.description && <p>{item.description}</p>}
                  </>
                )} />
                <Section title="Projets" items={analysis.projects} render={(item) => (
                  <>
                    <strong>{item.name}</strong>
                    {item.description && <p>{item.description}</p>}
                  </>
                )} />
                <Section title="Formation" items={analysis.education} render={(item) => (
                  <>
                    <strong>{item.degree}</strong>
                    <span className="block text-muted">{[item.school, item.year].filter(Boolean).join(', ')}</span>
                  </>
                )} />
                <Section title="Points forts" items={analysis.strengths} render={(item) => item} />
              </div>
            </div>
          </div>
        )}
      </Modal>

      {report && opened === 'invite' && <InviteDialog report={report} jobTitle={jobTitle} onClose={() => setOpened(null)} />}
      {report && opened === 'video' && <VideoInterviewDialog candidateId={candidateId} report={report} jobTitle={jobTitle} onClose={() => setOpened(null)} />}
      {report && opened === 'questions' && <QuestionsDialog candidateId={candidateId} onClose={() => setOpened(null)} />}
    </>
  )
}
