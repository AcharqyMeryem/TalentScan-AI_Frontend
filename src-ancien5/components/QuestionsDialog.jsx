import { RefreshCw } from 'lucide-react'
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
    <Modal title="Questions d'entretien" text="Pour vous uniquement, elles ne sont pas envoyées au candidat." onClose={onClose}>
      {error && <p role="alert" className="alert mb-5">{error}</p>}

      <div className="flex flex-col gap-7">
        {groups.map(({ type, title }) => {
          const list = questions.filter((question) => question.type === type)
          if (list.length === 0) return null
          return (
            <section key={type} className="section">
              <h3 className="mb-2">{title}</h3>
              <ul>
                {list.map((item, index) => (
                  <li key={index} className="grid gap-x-5 gap-y-1 border-t border-line py-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
                    <strong>{item.topic}</strong>
                    <div>
                      <p>{item.question}</p>
                      <p className="text-muted">À vérifier : {item.goal}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      <div className="mt-5 flex justify-end">
        <button onClick={generate} disabled={loading} className={questions.length > 0 ? 'btn-soft' : 'btn-main'}>
          <RefreshCw size={18} />
          {loading ? 'Préparation...' : questions.length > 0 ? 'Générer de nouvelles questions' : 'Générer les questions'}
        </button>
      </div>
    </Modal>
  )
}
