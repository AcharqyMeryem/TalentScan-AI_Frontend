import { Plus } from 'lucide-react'
import ScoreRing from './ScoreRing.jsx'
import useSlide from './useSlide.js'

const initials = (name) => name.split(' ').slice(0, 2).map((word) => word[0]).join('').toUpperCase()

// Colonne de gauche : les candidats classés, le meilleur en premier
export default function CandidateList({ candidates, selectedId, statusOf, waiting, busy, onSelect, onAnalyzeAll, onImport }) {
  const listRef = useSlide()

  return (
    <section aria-label="Candidats" className="glass min-w-0 p-3 lg:col-span-2 xl:col-span-1">
      <ul ref={listRef} className="relative flex gap-1 overflow-x-auto p-0.5 xl:max-h-[34rem] xl:flex-col xl:overflow-x-hidden xl:overflow-y-auto">
        {candidates.map((candidate, index) => {
          const name = candidate.fullName ?? candidate.cvFileName
          return (
            <li key={candidate.id} data-key={candidate.id} className="w-60 shrink-0 xl:w-full">
              <button
                onClick={() => onSelect(candidate.id)}
                aria-pressed={candidate.id === selectedId}
                className={`fly-in flex w-full items-center gap-3 rounded-2xl p-2.5 text-left ${candidate.id === selectedId ? 'bg-white ring-2 ring-bleu' : 'hover:bg-white'}`}
                style={{ animationDelay: `${Math.min(index, 8) * 0.07}s` }}
              >
                <ScoreRing score={candidate.score} size={54}>{candidate.score ?? initials(name)}</ScoreRing>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate">{name}</strong>
                  <span className="block truncate text-sm text-muted">{statusOf(candidate)}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <div className="mt-2 flex flex-wrap gap-2 xl:flex-col">
        {waiting > 1 && !busy && (
          <button onClick={onAnalyzeAll} className="btn-main">Analyser les {waiting} CV</button>
        )}
        <button onClick={onImport} disabled={busy} className="flex min-h-13 flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#6f93e8] px-4 font-semibold not-disabled:hover:bg-white">
          <Plus size={18} />Ajouter des CV
        </button>
      </div>
    </section>
  )
}
