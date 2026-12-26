import { Download, Eye, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import api, { errorMessage } from '../api.js'
import ReportDialog from '../components/ReportDialog.jsx'
import { downloadReport } from '../pdf.js'

const statusLabels = {
  PENDING: 'En attente',
  COMPLETED: 'Analysé',
  FAILED: 'Échec',
}
const statusColors = {
  PENDING: 'bg-marker',
  COMPLETED: 'bg-leaf',
  FAILED: 'bg-red-100 text-red-900',
}

export default function Candidates() {
  const [candidates, setCandidates] = useState(null)
  const [jobFilter, setJobFilter] = useState('')
  const [minScore, setMinScore] = useState('')
  const [sort, setSort] = useState('score')
  const [opened, setOpened] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/candidates')
      .then((response) => setCandidates(response.data))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  async function remove(candidate) {
    const name = candidate.fullName ?? candidate.cvFileName
    if (!window.confirm(`Supprimer ${name}, son CV et son analyse ?`)) return

    setError('')
    try {
      await api.delete(`/candidates/${candidate.id}`)
      setCandidates(candidates.filter((item) => item.id !== candidate.id))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function download(candidate) {
    setError('')
    try {
      const response = await api.get(`/analysis/${candidate.id}`)
      await downloadReport(response.data, candidate.jobTitle)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  if (!candidates) return error ? <p role="alert" className="alert">{error}</p> : <p className="text-muted">Chargement...</p>

  // Rang du candidat parmi ceux de la même offre ; deux scores égaux ont le même rang
  function rankOf(candidate) {
    const rivals = candidates.filter((c) => c.jobOfferId === candidate.jobOfferId && c.score !== null)
    return `Rang ${1 + rivals.filter((c) => c.score > candidate.score).length} sur ${rivals.length}`
  }

  // Une seule ligne par offre, même si elle a plusieurs candidats
  const jobs = [...new Map(candidates.map((c) => [c.jobOfferId, c.jobTitle]))]

  const visible = candidates
    .filter((c) => !jobFilter || c.jobOfferId === Number(jobFilter))
    .filter((c) => !minScore || (c.score !== null && c.score >= Number(minScore)))
    .sort((a, b) => sort === 'score'
      ? (b.score ?? -1) - (a.score ?? -1)
      : b.createdAt.localeCompare(a.createdAt))

  return (
    <>
      <h1 className="text-center text-3xl font-bold">Candidats</h1>

      <div className="card mt-6 grid gap-4 sm:grid-cols-3">
        <label className="font-semibold">
          Offre
          <select value={jobFilter} onChange={(event) => setJobFilter(event.target.value)} className="field">
            <option value="">Toutes les offres</option>
            {jobs.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
          </select>
        </label>
        <label className="font-semibold">
          Score
          <select value={minScore} onChange={(event) => setMinScore(event.target.value)} className="field">
            <option value="">Tous les scores</option>
            <option value="25">25 et plus</option>
            <option value="50">50 et plus</option>
            <option value="75">75 et plus</option>
          </select>
        </label>
        <label className="font-semibold">
          Trier par
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="field">
            <option value="score">Meilleur score</option>
            <option value="date">Import le plus récent</option>
          </select>
        </label>
      </div>

      {error && <p role="alert" className="alert mt-4">{error}</p>}

      <section className="card mt-4 p-0">
        <p role="status" className="px-6 py-4 text-muted">{visible.length} candidat(s) affiché(s) sur {candidates.length}</p>
        {visible.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-5xl text-left">
              <thead className="bg-ground text-base text-muted">
                <tr>
                  <th className="py-2.5 pr-4 pl-6 font-normal">Score</th>
                  <th className="py-2.5 pr-4 font-normal">Candidat</th>
                  <th className="py-2.5 pr-4 font-normal">Offre</th>
                  <th className="py-2.5 pr-4 font-normal">Compétences démontrées</th>
                  <th className="py-2.5 pr-4 font-normal">Analyse</th>
                  <th className="py-2.5 pr-6 font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((candidate) => (
                  <tr key={candidate.id} className="border-t border-line">
                    <td className="py-3 pr-4 pl-6 whitespace-nowrap">
                      <strong className="font-title text-2xl font-bold text-wine">{candidate.score ?? '–'}</strong>
                      {candidate.score !== null && <span className="block text-base text-muted">{rankOf(candidate)}</span>}
                    </td>
                    <td className="py-3 pr-4">
                      <strong className="font-semibold">{candidate.fullName ?? candidate.cvFileName}</strong>
                      {candidate.fullName && <span className="block text-base text-muted">{candidate.cvFileName}</span>}
                    </td>
                    <td className="py-3 pr-4">{candidate.jobTitle}</td>
                    <td className="py-3 pr-4">{candidate.matchedSkills.join(', ') || '–'}</td>
                    <td className="py-3 pr-4">
                      <span className={`rounded-full px-3 py-1 text-base whitespace-nowrap ${statusColors[candidate.status]}`}>{statusLabels[candidate.status]}</span>
                    </td>
                    <td className="py-3 pr-6">
                      <div className="flex gap-2">
                        {candidate.score === null ? (
                          <Link to="/upload" className="btn-main">Analyser</Link>
                        ) : (
                          <>
                            <button onClick={() => setOpened(candidate)} className="btn-main"><Eye size={18} />Rapport</button>
                            <button onClick={() => download(candidate)} className="btn-soft"><Download size={18} />PDF</button>
                          </>
                        )}
                        <button onClick={() => remove(candidate)} className="btn-danger"><Trash2 size={18} />Supprimer</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {opened && <ReportDialog candidateId={opened.id} jobTitle={opened.jobTitle} onClose={() => setOpened(null)} />}
    </>
  )
}
