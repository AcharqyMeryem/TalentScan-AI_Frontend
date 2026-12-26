import { useEffect, useRef, useState } from 'react'
import api, { errorMessage } from '../api.js'
import { criteria } from '../labels.js'
import useSlide from './useSlide.js'

const everything = criteria.map((item) => item.name)

// Compare les candidats : chaque critère ajoute de la distance vers 100.
// Retirer un critère change seulement cet affichage, jamais le score enregistré.
export default function ScoreRace({ candidates, onOpen }) {
  const [matches, setMatches] = useState(null) // id du candidat -> critères
  const [shown, setShown] = useState([]) // critères comptés
  const [error, setError] = useState('')
  const timers = useRef([])
  const listRef = useSlide()

  // Ajoute les critères un par un
  function play() {
    timers.current.forEach(clearTimeout)
    setShown([])
    timers.current = everything.map((_, index) => (
      setTimeout(() => setShown(everything.slice(0, index + 1)), 300 + index * 750)
    ))
  }

  useEffect(() => {
    let ignore = false
    Promise.all(candidates.map((candidate) => api.get(`/analysis/${candidate.id}`)))
      .then((responses) => {
        if (ignore) return
        setMatches(new Map(responses.map(({ data }) => [data.candidateId, data.match.criteria])))
        play()
      })
      .catch((err) => { if (!ignore) setError(errorMessage(err)) })
    return () => {
      ignore = true
      timers.current.forEach(clearTimeout)
    }
  }, [candidates])

  function toggle(name) {
    timers.current.forEach(clearTimeout)
    setShown(shown.includes(name) ? shown.filter((item) => item !== name) : [...shown, name])
  }

  if (error) return <p role="alert" className="alert mt-5">{error}</p>
  if (!matches) return <p className="mt-5 text-muted">Chargement...</p>

  const rows = candidates
    .map((candidate) => {
      const list = matches.get(candidate.id) ?? []
      const total = list.reduce((sum, item) => sum + item.maxPoints, 0) || 1
      const parts = list.map((item) => ({ ...item, value: shown.includes(item.name) ? (item.points / total) * 100 : 0 }))
      return { candidate, parts, score: parts.reduce((sum, item) => sum + item.value, 0) }
    })
    .sort((a, b) => b.score - a.score)

  return (
    <section aria-label="Comparaison des scores" className="glass mt-5 p-4 sm:p-7">
      <div className="mb-4 flex flex-wrap gap-2">
        {criteria.map(({ name, color }) => (
          <button
            key={name}
            onClick={() => toggle(name)}
            aria-pressed={shown.includes(name)}
            className={`flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-bleu px-4 font-semibold ${shown.includes(name) ? 'bg-white' : 'border-dashed text-muted'}`}
          >
            <span className="size-3.5 rounded" style={{ background: color }} />{name}
          </button>
        ))}
        <button onClick={play} className="min-h-11 px-3 font-semibold underline">Rejouer</button>
      </div>

      <ol ref={listRef} className="relative">
        {rows.map(({ candidate, parts, score }, index) => (
          <li key={candidate.id} data-key={candidate.id} className="border-t border-line">
            <button onClick={() => onOpen(candidate.id)} className="grid w-full items-center gap-x-5 gap-y-1.5 py-3 text-left md:grid-cols-[13rem_minmax(0,1fr)]">
              <strong className="truncate">{index + 1}. {candidate.fullName ?? candidate.cvFileName}</strong>
              <span className="relative mr-7 block h-11 rounded-full bg-ciel">
                <span className="absolute inset-y-0 left-0 flex overflow-hidden rounded-full transition-[width] duration-700" style={{ width: `${score}%` }}>
                  {parts.map((item) => (
                    <span key={item.name} className="transition-[flex-grow] duration-700" style={{ flex: `${item.value} 0 0`, background: criteria.find((c) => c.name === item.name)?.color }} />
                  ))}
                </span>
                <span className="absolute -top-0.5 grid size-12 -translate-x-1/2 place-items-center rounded-full border-3 border-bleu bg-white font-bold transition-[left] duration-700" style={{ left: `${score}%` }}>
                  {Math.round(score)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-sm text-muted">Retirer un critère sert à comparer. Le score enregistré ne change pas.</p>
    </section>
  )
}
