import { matchLevel, readable } from '../labels.js'
import ScoreRing from './ScoreRing.jsx'

export default function ScorePanel({ match }) {
  return (
    <>
      <div className="flex justify-center">
        <ScoreRing score={match.score} size={178}>
          <strong className="text-6xl leading-none font-extrabold tracking-tight">{match.score}</strong>
          <span className="mt-1 text-sm font-medium text-muted">sur 100</span>
        </ScoreRing>
      </div>
      <p className="mt-3 text-center font-semibold">{matchLevel(match.score)}</p>

      <dl className="mt-5 flex flex-col gap-3.5">
        {match.criteria.map((item) => (
          <div key={item.name}>
            <div className="flex justify-between gap-3">
              <dt>{item.name}</dt>
              <dd className="font-bold whitespace-nowrap">{item.points.toLocaleString('fr-FR')} / {item.maxPoints}</dd>
            </div>
            <div className="my-1.5 h-2.5 overflow-hidden rounded-full bg-line">
              <div className="bar-fill h-full rounded-full" style={{ width: `${(item.points / item.maxPoints) * 100}%` }} />
            </div>
            <p className="text-sm text-muted">{readable(item.detail)}</p>
          </div>
        ))}
      </dl>

      {match.unprovenSkills.length > 0 && (
        <p className="mt-5"><strong>Non démontré, à aborder en entretien :</strong> {match.unprovenSkills.join(', ')}</p>
      )}
    </>
  )
}
