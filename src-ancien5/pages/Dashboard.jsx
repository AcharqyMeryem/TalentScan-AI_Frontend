import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import api, { errorMessage } from '../api.js'
import OfferCards from '../components/OfferCards.jsx'

export default function Dashboard() {
  const [data, setData] = useState(null) // { jobs, candidates }
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/jobs'), api.get('/candidates')])
      .then(([jobs, candidates]) => setData({ jobs: jobs.data, candidates: candidates.data }))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  if (error) return <p role="alert" className="alert">{error}</p>
  if (!data) return <p className="text-muted">Chargement...</p>

  const empty = data.jobs.length === 0

  return (
    <>
      <div className="mb-10 text-center">
        <h1>Mes offres</h1>
        <p className="mt-2 text-lg text-muted">
          {empty ? 'Créez votre première offre pour commencer.' : 'Choisissez une offre pour continuer.'}
        </p>
        {empty && <Link to="/jobs" className="btn-main mt-6">Créer une offre</Link>}
      </div>

      <OfferCards jobs={data.jobs} candidates={data.candidates} />
    </>
  )
}
