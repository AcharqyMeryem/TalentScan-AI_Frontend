import { Download, Eye, Trash2, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import api, { errorMessage } from '../api.js'
import PageTitle from '../components/PageTitle.jsx'
import ReportDialog from '../components/ReportDialog.jsx'
import { downloadReport } from '../pdf.js'

const statusLabels = {
  PENDING: 'En attente',
  FAILED: "L'analyse a échoué",
}

export default function Candidates() {
  const [candidates, setCandidates] = useState(null)
  const [params] = useSearchParams() // /candidates?offre=1 ouvre la page déjà filtrée
  const [jobFilter, setJobFilter] = useState(params.has('offre') ? Number(params.get('offre')) : null)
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
    .filter((c) => jobFilter === null || c.jobOfferId === jobFilter)
    .filter((c) => !minScore || (c.score !== null && c.score >= Number(minScore)))
    .sort((a, b) => sort === 'score'
      ? (b.score ?? -1) - (a.score ?? -1)
      : b.createdAt.localeCompare(a.createdAt))

  return (
    <>
      <PageTitle title={jobs.find(([id]) => id === jobFilter)?.[1] ?? 'Tous les candidats'} text={`${visible.length} candidat${visible.length > 1 ? 's' : ''} affiché${visible.length > 1 ? 's' : ''} sur ${candidates.length}`}>
        <Link to={jobFilter === null ? '/upload' : `/upload?offre=${jobFilter}`} className="btn-main"><Upload size={18} />Importer des CV</Link>
      </PageTitle>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setJobFilter(null)} aria-pressed={jobFilter === null} className="tab">
            Toutes les offres<strong>{candidates.length}</strong>
          </button>
          {jobs.map(([id, title]) => (
            <button key={id} onClick={() => setJobFilter(id)} aria-pressed={jobFilter === id} className="tab">
              {title}<strong>{candidates.filter((c) => c.jobOfferId === id).length}</strong>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2.5 font-semibold">
            Score
            <select value={minScore} onChange={(event) => setMinScore(event.target.value)} className="field mt-0 min-h-11 w-auto py-2">
              <option value="">Tous</option>
              <option value="25">25 et plus</option>
              <option value="50">50 et plus</option>
              <option value="75">75 et plus</option>
            </select>
          </label>
          <label className="flex items-center gap-2.5 font-semibold">
            Trier
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="field mt-0 min-h-11 w-auto py-2">
              <option value="score">Meilleur score</option>
              <option value="date">Plus récent</option>
            </select>
          </label>
        </div>
      </div>

      {error && <p role="alert" className="alert mb-5">{error}</p>}

      <section className="border-t-3 border-ink">
        {visible.length === 0 && (
          <p className="py-5 text-muted">{candidates.length === 0 ? 'Aucun candidat. Importez vos premiers CV.' : 'Aucun candidat ne correspond à ces filtres.'}</p>
        )}
        {visible.length > 0 && (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-4xl text-left">
              <thead className="text-muted">
                <tr>
                  <th className="py-2.5 pr-4 font-normal">Score</th>
                  <th className="py-2.5 pr-4 font-normal">Candidat</th>
                  <th className="py-2.5 pr-4 font-normal">Offre et compétences démontrées</th>
                  <th className="py-2.5"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {visible.map((candidate) => (
                  <tr key={candidate.id} className="border-t border-line">
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <strong className={`text-3xl leading-none font-extrabold ${candidate.score >= 75 ? 'text-rouge' : ''}`}>{candidate.score ?? '–'}</strong>
                      {candidate.score !== null && <span className="block text-muted">{rankOf(candidate)}</span>}
                    </td>
                    <td className="py-3 pr-4">
                      <strong className="block">{candidate.fullName ?? candidate.cvFileName}</strong>
                      <span className="text-muted">{candidate.status === 'COMPLETED' ? candidate.cvFileName : statusLabels[candidate.status]}</span>
                    </td>
                    <td className="py-3 pr-4">
                      <strong className="block font-semibold">{candidate.jobTitle}</strong>
                      <span className="text-muted">
                        {candidate.score === null ? 'CV pas encore analysé' : candidate.matchedSkills.join(', ') || 'Aucune compétence démontrée'}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex justify-end gap-2">
                        {candidate.score === null ? (
                          <Link to={`/upload?offre=${candidate.jobOfferId}`} className="btn-main">Analyser</Link>
                        ) : (
                          <>
                            <button onClick={() => setOpened(candidate)} className="btn-black"><Eye size={18} />Rapport</button>
                            <button onClick={() => download(candidate)} className="btn-soft"><Download size={18} />PDF</button>
                          </>
                        )}
                        <button onClick={() => remove(candidate)} className="btn-soft"><Trash2 size={18} />Supprimer</button>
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
