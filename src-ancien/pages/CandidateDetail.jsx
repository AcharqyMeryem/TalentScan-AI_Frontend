import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import api, { errorMessage } from '../api.js'
import CandidateReport from '../components/CandidateReport.jsx'

export default function CandidateDetail() {
    const { id } = useParams() // lit l'id dans l'adresse /candidates/1
    const [jobTitle, setJobTitle] = useState('')
    const [error, setError] = useState('')

    useEffect(() => {
        api.get(`/candidates/${id}`)
            .then((response) => setJobTitle(response.data.candidate.jobTitle))
            .catch((err) => setError(errorMessage(err)))
    }, [id])

    return (
        <main className="flex-1 px-6 py-8 md:px-8">
            <Link to="/candidates" className="mb-6 inline-block font-semibold underline">Retour aux candidats</Link>
            {error && <p role="alert" className="bg-red-100 p-4 text-red-900">{error}</p>}
            {jobTitle && <CandidateReport candidateId={id} jobTitle={jobTitle} />}
        </main>
    )
}