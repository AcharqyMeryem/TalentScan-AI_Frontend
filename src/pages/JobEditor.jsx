import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import api, { errorMessage } from '../api.js'
import JobForm from '../components/JobForm.jsx'

// Sans numéro dans l'adresse : nouvelle offre. Avec un numéro : modification.
export default function JobEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    api.get(`/jobs/${id}`)
      .then((response) => setJob(response.data))
      .catch((err) => setError(errorMessage(err)))
  }, [id])

  if (error) return <p role="alert" className="alert">{error}</p>
  if (id && !job) return <p className="text-muted">Chargement...</p>

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>{id ? "Modifier l'offre" : 'Nouvelle offre'}</h1>
          <p className="text-muted">Les critères de l'offre servent à calculer le score des candidats.</p>
        </div>
        <Link to={id ? `/offres/${id}` : '/'} className="btn-soft">Retour</Link>
      </div>
      <div className="glass p-5 sm:p-8">
        <JobForm
          key={id ?? 'new'}
          job={id ? job : null}
          onSaved={(saved) => navigate(`/offres/${saved.id}`)}
          onDeleted={() => navigate('/')}
        />
      </div>
    </div>
  )
}
