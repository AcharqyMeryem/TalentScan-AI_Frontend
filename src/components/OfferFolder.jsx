import { Link } from 'react-router'
import ScoreRing from './ScoreRing.jsx'

// Une offre est un dossier : les CV dépassent en haut, le résumé est devant
export default function OfferFolder({ job, candidates, order }) {
  const ranked = candidates.toSorted((a, b) => (b.score ?? -1) - (a.score ?? -1))
  const best = ranked.find((candidate) => candidate.score !== null)
  const waiting = candidates.filter((candidate) => candidate.score === null).length
  const papers = ranked.slice(0, 5).reverse() // le meilleur CV est devant

  return (
    <Link to={`/offres/${job.id}`} className="folder relative block h-80 rounded-3xl">
      <span className="folder-back absolute inset-0 rounded-3xl rounded-tl-none" />

      {papers.map((candidate, index) => (
        <span
          key={candidate.id}
          aria-hidden="true"
          className="paper absolute left-[7%] h-52 w-[86%] truncate rounded-md rounded-tr-2xl border border-line bg-white px-4 py-3.5 font-semibold"
          style={{
            top: 22 - (papers.length - index) * 8,
            rotate: `${(index - (papers.length - 1) / 2) * 2.2}deg`,
            animationDelay: `${order * 0.12 + index * 0.08}s`,
          }}
        >
          {candidate.fullName ?? candidate.cvFileName}
          <span className="mt-2 block h-1.5 w-3/5 rounded-full bg-line" />
        </span>
      ))}

      <span className="folder-front absolute inset-x-0 top-20 bottom-0 flex flex-col justify-between rounded-3xl border border-white p-5">
        <h2 className="line-clamp-2 text-2xl leading-tight">{job.title}</h2>
        {best ? (
          <span className="flex items-center gap-4">
            <ScoreRing score={best.score} size={84}>{best.score}</ScoreRing>
            <span className="min-w-0">
              <span className="block text-sm text-muted">Meilleur score</span>
              <strong className="line-clamp-2 break-words">{best.fullName ?? best.cvFileName}</strong>
            </span>
          </span>
        ) : (
          <span className="text-muted">{candidates.length > 0 ? 'Aucun CV analysé pour le moment' : 'Ouvrez le dossier pour ajouter des CV'}</span>
        )}
        <span>
          {candidates.length} CV
          {waiting > 0 && <strong className="text-bleu">, {waiting} à analyser</strong>}
        </span>
      </span>
    </Link>
  )
}
