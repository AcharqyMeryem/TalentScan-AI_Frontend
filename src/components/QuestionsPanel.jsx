import { RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api.js'

const groups = [
  { type: 'TECHNICAL', title: 'Questions techniques' },
  { type: 'EXPERIENCE', title: 'Expériences et projets' },
  { type: 'BEHAVIORAL', title: 'Questions comportementales' },
]

export default function QuestionsPanel({ candidateId }) {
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
    <>
      <p className="mb-4 text-muted">
        {questions.length > 0 ? 'Pour vous uniquement, le candidat ne les reçoit pas.' : "L'IA prépare 8 questions à partir du CV et des compétences non démontrées."}
      </p>
      {error && <p role="alert" className="alert mb-4">{error}</p>}

      <div className="flex flex-col gap-5 xl:max-h-[34rem] xl:overflow-y-auto">
        {groups.map(({ type, title }) => {
          const list = questions.filter((question) => question.type === type)
          if (list.length === 0) return null
          return (
            <section key={type}>
              <h3 className="text-bleu">{title}</h3>
              <ul>
                {list.map((item, index) => (
                  <li key={index} className="border-b border-line py-3">
                    <strong className="block">{item.topic}</strong>
                    {item.question}
                    <span className="mt-1 block text-sm text-muted">À vérifier : {item.goal}</span>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      <button onClick={generate} disabled={loading} className={`mt-5 w-full ${questions.length > 0 ? 'btn-soft' : 'btn-main'}`}>
        <RefreshCw size={18} />
        {loading ? 'Préparation...' : questions.length > 0 ? 'Générer de nouvelles questions' : 'Générer les questions'}
      </button>
    </>
  )
}
