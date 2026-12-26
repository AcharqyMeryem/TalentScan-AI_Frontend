import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api.js'
import { readable } from '../labels.js'
import InterviewQuestions from './InterviewQuestions.jsx'
import InviteDialog from './InviteDialog.jsx'
const statusLabels = {
    SATISFIED: 'Atteint',
    PARTIAL: 'Partiel',
    NOT_DEMONSTRATED: 'Non démontré',
}

// Une rubrique du CV, masquée si elle est vide
function Section({ title, items, render }) {
    if (items.length === 0) return null
    return (
        <section>
            <h3 className="mb-2 text-xl font-semibold">{title}</h3>
            <ul>
                {items.map((item, index) => (
                    <li key={index} className="border-t border-line py-3">{render(item)}</li>
                ))}
            </ul>
        </section>
    )
}

export default function CandidateReport({ candidateId, jobTitle }) {
    const [report, setReport] = useState(null)
    const [error, setError] = useState('')
    const [inviting, setInviting] = useState(false)
    useEffect(() => {
        let ignore = false // évite d'afficher une réponse arrivée trop tard
        api.get(`/analysis/${candidateId}`)
            .then((response) => { if (!ignore) setReport(response.data) })
            .catch((err) => { if (!ignore) setError(errorMessage(err)) })
        return () => { ignore = true }
    }, [candidateId])

    if (error) {
        return <p role="alert" className="bg-red-100 p-4 text-red-900">{error}</p>
    }
    if (!report) {
        return <p className="text-muted">Chargement du rapport...</p>
    }

    const { analysis, match } = report

    return (
        <article className="flex flex-col gap-10">
            <header>
                <h2 className="text-4xl font-bold">{analysis.fullName ?? report.cvFileName}</h2>
                <p className="mt-1 text-muted">
                    {[analysis.professionalTitle, analysis.email].filter(Boolean).join(', ')}
                </p>
                <p className="mt-4 max-w-3xl">{analysis.summary}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                    <button onClick={() => setInviting(true)} className="bg-pine px-5 py-3 font-semibold text-white hover:bg-muted">
                        Inviter à l'entretien
                    </button>
                    <a href="#questions" className="border border-pine px-5 py-3 font-semibold hover:bg-mist">
                        Questions d'entretien
                    </a>
                </div>
            </header>


            <div className="grid gap-x-12 gap-y-10 xl:grid-cols-[3fr_2fr]">
                <section>
                    <h3 className="mb-3 text-xl font-semibold">Ce que dit le CV</h3>
                    {match.matchedSkills.map((item) => (
                        <div key={item.skill} className="border-t border-line py-3">
                            <strong className="font-semibold">{item.skill}</strong>
                            <p className="mt-1">
                                {item.evidence
                                    ? <mark className="bg-marker box-decoration-clone px-1 py-0.5 text-pine">{item.evidence}</mark>
                                    : <span className="text-muted">Compétence citée dans le CV.</span>}
                            </p>
                        </div>
                    ))}
                    {match.unprovenSkills.length > 0 && (
                        <div className="border-t border-line py-3">
                            <strong className="font-semibold">{match.unprovenSkills.join(', ')}</strong>
                            <p className="mt-1 text-muted">Non démontré dans le CV. À aborder pendant l'entretien.</p>
                        </div>
                    )}
                </section>

                <section>
                    <h3 className="mb-3 text-xl font-semibold">Pourquoi {match.score} sur 100</h3>
                    <dl>
                        {match.criteria.map((item) => (
                            <div key={item.name} className="flex justify-between gap-4 border-t border-line py-3">
                                <dt>
                                    {item.name}
                                    <span className="block text-base text-muted">
                    {statusLabels[item.status]} : {readable(item.detail)}
                  </span>
                                </dt>
                                <dd className="whitespace-nowrap font-semibold">
                                    {item.points.toLocaleString('fr-FR')} / {item.maxPoints}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </section>
            </div>

            <div className="grid gap-x-12 gap-y-10 xl:grid-cols-2">
                <Section title="Expériences" items={analysis.experiences} render={(item) => (
                    <>
                        <strong className="font-semibold">{item.title}</strong>
                        <span className="block text-base text-muted">{[item.company, item.period].filter(Boolean).join(', ')}</span>
                        {item.description && <p className="mt-1">{item.description}</p>}
                    </>
                )} />
                <Section title="Projets" items={analysis.projects} render={(item) => (
                    <>
                        <strong className="font-semibold">{item.name}</strong>
                        {item.description && <p className="mt-1">{item.description}</p>}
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

            {analysis.technicalSkills.length > 0 && (
                <section>
                    <h3 className="mb-2 text-xl font-semibold">Toutes les compétences techniques</h3>
                    <p className="max-w-3xl">{analysis.technicalSkills.join(', ')}</p>
                </section>
            )}
            <InterviewQuestions candidateId={candidateId} />

            {inviting && <InviteDialog report={report} jobTitle={jobTitle} onClose={() => setInviting(false)} />}
        </article>
    )
}