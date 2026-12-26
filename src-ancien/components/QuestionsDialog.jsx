import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api.js'
import Modal from './Modal.jsx'

const groups = [
  { type: 'TECHNICAL', title: 'Questions techniques' },
  { type: 'EXPERIENCE', title: 'Expériences et projets' },
  { type: 'BEHAVIORAL', title: 'Questions comportementales' },
]

export default function QuestionsDialog({ candidateId, onClose }) {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Relit les questions déjà enregistrées, sans appeler Gemini
  useEffect(() => {
    let ignore = false
    api.get(`/interviews/${candidateId}`)
      .then((response) => { if (!ignore) setQuestions(response.data.questions) })
      .catch((err) => {
        // 404 = pas encore de questions, ce n'est pas une erreur
        if (!ignore && err.response?.status !== 404) setError(errorMessage(err))
      })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [candidateId])

  async function generate() {
    if (questions.length > 0 && !window.confirm('Remplacer les questions actuelles par de nouvelles ?')) return

    setLoading(true)
    setError('')
    try {
      const response = await api.post(`/interviews/${candidateId}`)
      setQuestions(response.data.questions)
    } catch (err) {
      setError(errorMessage(err))
    }
    setLoading(false)
  }

  return (
    <Modal title="Questions d'entretien" onClose={onClose}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted">Pour vous uniquement, elles ne sont pas envoyées au candidat.</p>
        <button onClick={generate} disabled={loading} className={questions.length > 0 ? 'btn-soft' : 'btn-main'}>
          {loading ? 'Préparation...' : questions.length > 0 ? 'Générer de nouvelles questions' : 'Générer les questions'}
        </button>
      </div>
      {error && <p role="alert" className="alert mt-4">{error}</p>}

      {groups.map(({ type, title }) => {
        const list = questions.filter((question) => question.type === type)
        if (list.length === 0) return null
        return (
          <section key={type} className="mt-6">
            <h3 className="mb-3 text-lg font-semibold text-wine">{title}</h3>
            <ul className="flex flex-col gap-3">
              {list.map((item, index) => (
                <li key={index} className="rounded-2xl bg-ground p-4">
                  <strong className="font-semibold">{item.topic}</strong>
                  <p>{item.question}</p>
                  <p className="mt-1 text-base text-muted">À vérifier : {item.goal}</p>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </Modal>
  )
}
