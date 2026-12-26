import { useEffect, useState } from 'react'
import api, { errorMessage } from '../api.js'

const groups = [
    { type: 'TECHNICAL', title: 'Questions techniques' },
    { type: 'EXPERIENCE', title: 'Expériences et projets' },
    { type: 'BEHAVIORAL', title: 'Questions comportementales' },
]

export default function InterviewQuestions({ candidateId }) {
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
        const replace = questions.length === 0 || window.confirm('Remplacer les questions actuelles par de nouvelles ?')
        if (!replace) return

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
        <section id="questions" className="border-t-2 border-pine pt-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-3xl font-bold">Questions d'entretien</h2>
                <button onClick={generate} disabled={loading} className="border border-pine px-5 py-3 font-semibold hover:bg-mist">
                    {loading ? 'Préparation...' : questions.length > 0 ? 'Générer de nouvelles questions' : 'Générer les questions'}
                </button>
            </div>
            <p className="mt-2 text-muted">Pour vous uniquement : elles ne sont pas envoyées au candidat.</p>
            {error && <p role="alert" className="mt-4 bg-red-100 p-4 text-red-900">{error}</p>}

            {groups.map(({ type, title }) => {
                const list = questions.filter((question) => question.type === type)
                if (list.length === 0) return null
                return (
                    <div key={type} className="mt-8 max-w-4xl">
                        <h3 className="mb-2 text-xl font-semibold">{title}</h3>
                        <ul>
                            {list.map((item, index) => (
                                <li key={index} className="border-t border-line py-4">
                                    <strong className="font-semibold">{item.topic}</strong>
                                    <p className="mt-1">{item.question}</p>
                                    <p className="mt-1 text-base text-muted">À vérifier : {item.goal}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                )
            })}
        </section>
    )
}