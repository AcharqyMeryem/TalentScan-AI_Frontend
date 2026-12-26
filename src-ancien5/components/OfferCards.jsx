import { Link } from 'react-router'

// Une carte par offre. Une offre créée dans la page Offres apparaît ici toute seule.
export default function OfferCards({ jobs, candidates }) {
  return (
    <ul className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {jobs.map((job) => {
        const count = candidates.filter((candidate) => candidate.jobOfferId === job.id).length

        return (
          <li key={job.id} className="flex flex-col rounded-xl border border-t-[6px] border-line border-t-rouge p-6">
            <h2 className="line-clamp-2 min-h-14 break-words">{job.title}</h2>
            <p className="mt-4 text-lg text-muted">
              <strong className="block text-6xl leading-tight font-extrabold text-ink">{count}</strong>
              {count > 1 ? 'CV reçus' : 'CV reçu'}
            </p>
            <div className="mt-auto pt-6">
              {count > 0
                ? <Link to={`/candidates?offre=${job.id}`} aria-label={`Voir les candidats pour ${job.title}`} className="btn-main min-h-13 w-full">Voir les candidats</Link>
                : <Link to={`/upload?offre=${job.id}`} aria-label={`Importer des CV pour ${job.title}`} className="btn-main min-h-13 w-full">Importer des CV</Link>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
