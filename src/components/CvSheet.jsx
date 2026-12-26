import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api.js'

// Coupe le texte du CV autour des preuves, pour pouvoir les surligner
function splitByProofs(text, proofs) {
  const patterns = proofs
    .map((proof) => proof.match(/[\p{L}\p{N}+#]+/gu)) // les mots de la preuve
    .filter(Boolean)
    .map((words) => words.map((word) => word.replaceAll('+', '\\+')).join('[^\\p{L}\\p{N}+#]+'))
  if (patterns.length === 0) return [text]
  // Les parenthèses gardent la preuve dans le résultat : une case sur deux est une preuve
  return text.split(new RegExp(`(${patterns.join('|')})`, 'giu'))
}

// Une rubrique du CV, masquée si elle est vide
function Section({ title, items, render }) {
  if (items.length === 0) return null
  return (
    <section>
      <h3 className="mb-1.5">{title}</h3>
      <ul className="flex flex-col gap-2.5">{items.map((item, index) => <li key={index}>{render(item)}</li>)}</ul>
    </section>
  )
}

function Summary({ report }) {
  const { analysis, match } = report
  return (
    <div className="flex flex-col gap-5">
      <p>{analysis.summary}</p>
      {match.matchedSkills.length > 0 && (
        <dl>
          {match.matchedSkills.map((item, index) => (
            <div key={item.skill} className="grid gap-x-4 border-t border-line py-2.5 sm:grid-cols-[8rem_minmax(0,1fr)]">
              <dt className="font-bold break-words">{item.skill}</dt>
              <dd>
                {item.evidence
                  ? <mark className="proof" style={{ animationDelay: `${0.3 + index * 0.2}s` }}>{item.evidence}</mark>
                  : <span className="text-muted">Citée dans le CV</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <Section title="Expériences" items={analysis.experiences} render={(item) => (
        <>
          <span className="font-medium">{item.title}</span>
          <span className="block text-muted">{[item.company, item.period].filter(Boolean).join(', ')}</span>
          {item.description}
        </>
      )} />
      <Section title="Projets" items={analysis.projects} render={(item) => (
        <>
          <span className="font-medium">{item.name}</span>
          {item.description && <span className="block">{item.description}</span>}
        </>
      )} />
      <Section title="Formation" items={analysis.education} render={(item) => (
        <>
          <span className="font-medium">{item.degree}</span>
          <span className="block text-muted">{[item.school, item.year].filter(Boolean).join(', ')}</span>
        </>
      )} />
      <Section title="Points forts" items={analysis.strengths} render={(item) => item} />
    </div>
  )
}

// Au centre : la synthèse de l'IA, ou le texte du CV. La ligne turquoise passe pendant la lecture.
export default function CvSheet({ candidate, report, reading }) {
  const [view, setView] = useState('summary')
  const [text, setText] = useState(null)
  const [error, setError] = useState('')
  const showText = candidate.score === null || view === 'text'

  useEffect(() => {
    if (!showText) return
    let ignore = false // évite d'afficher une réponse arrivée trop tard
    api.get(`/candidates/${candidate.id}`)
      .then((response) => { if (!ignore) setText(response.data.extractedText) })
      .catch((err) => { if (!ignore) setError(errorMessage(err)) })
    return () => { ignore = true }
  }, [candidate.id, showText])

  const proofs = report?.match.matchedSkills.map((item) => item.evidence).filter(Boolean) ?? []

  return (
    <div className="stage overflow-hidden rounded-3xl p-3 sm:p-5">
      <article className="sheet relative mx-auto max-w-2xl overflow-hidden rounded-lg rounded-tr-3xl bg-white p-5 sm:p-8">
        <h2 className="text-2xl">{candidate.fullName ?? candidate.cvFileName}</h2>
        <p className="break-words text-muted">{candidate.score === null ? 'Texte lu dans le PDF' : report?.analysis.email ?? candidate.cvFileName}</p>

        {candidate.score !== null && (
          <div className="switch my-5 max-w-sm">
            <button aria-pressed={view === 'summary'} onClick={() => setView('summary')}>Synthèse</button>
            <button aria-pressed={view === 'text'} onClick={() => setView('text')}>Texte du CV</button>
          </div>
        )}

        {error && <p role="alert" className="alert mt-4">{error}</p>}
        {!showText && (report ? <Summary report={report} /> : <p className="text-muted">Chargement...</p>)}
        {showText && !error && (
          <div className="mt-4 max-h-[34rem] overflow-y-auto break-words whitespace-pre-line" tabIndex="0">
            {text === null
              ? 'Chargement du CV...'
              : splitByProofs(text, proofs).map((part, index) => (
                  index % 2 === 1 ? <mark key={index} className="proof">{part}</mark> : part
                ))}
          </div>
        )}
        {reading && <div aria-hidden="true" className="scan pointer-events-none absolute inset-x-0 h-16" />}
      </article>
    </div>
  )
}
