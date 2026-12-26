import { useState } from 'react'
import api, { errorMessage } from '../api.js'
import { educationLabels } from '../labels.js'

const inputClass = 'mt-1 w-full border border-muted bg-white px-3 py-2.5'

// "Java, Spring Boot" devient ["Java", "Spring Boot"]
function toList(text) {
    return text.split(',').map((skill) => skill.trim()).filter(Boolean)
}

export default function JobForm({ job, onSaved, onDeleted }) {
    const [form, setForm] = useState({
        title: job?.title ?? '',
        description: job?.description ?? '',
        requiredSkills: job?.requiredSkills.join(', ') ?? '',
        optionalSkills: job?.optionalSkills.join(', ') ?? '',
        requiredExperience: job?.requiredExperience ?? 0,
        requiredEducation: job?.requiredEducation ?? 'BAC_3',
    })
    const [errors, setErrors] = useState({})
    const [message, setMessage] = useState('')
    const [busy, setBusy] = useState(false)

    function change(event) {
        setForm({ ...form, [event.target.name]: event.target.value })
    }

    function showError(err) {
        setErrors(err.response?.data?.errors ?? {})
        setMessage(errorMessage(err))
        setBusy(false)
    }

    async function save(event) {
        event.preventDefault() // empêche le rechargement de la page
        setBusy(true)
        setErrors({})
        setMessage('')

        const data = {
            ...form,
            requiredSkills: toList(form.requiredSkills),
            optionalSkills: toList(form.optionalSkills),
            requiredExperience: Number(form.requiredExperience),
        }

        try {
            const response = job
                ? await api.put(`/jobs/${job.id}`, data)
                : await api.post('/jobs', data)
            setBusy(false)
            onSaved(response.data)
        } catch (err) {
            showError(err)
        }
    }

    async function remove() {
        const confirmed = window.confirm(
            `Supprimer « ${job.title} » ? Ses candidats et leurs analyses seront aussi supprimés.`,
        )
        if (!confirmed) return

        setBusy(true)
        try {
            await api.delete(`/jobs/${job.id}`)
            onDeleted(job.id)
        } catch (err) {
            showError(err)
        }
    }

    // Affiche l'erreur d'un champ, si elle existe
    const fieldError = (name) =>
        errors[name] && <span className="block text-base text-red-800">{errors[name]}</span>

    return (
        <form onSubmit={save} noValidate className="flex max-w-3xl flex-col gap-5">
            {message && <p role="alert" className="bg-red-100 p-4 text-red-900">{message}</p>}

            <label className="font-semibold">
                Titre du poste
                <input name="title" value={form.title} onChange={change} className={`${inputClass} font-normal`} />
                {fieldError('title')}
            </label>

            <label className="font-semibold">
                Description
                <textarea name="description" rows="5" value={form.description} onChange={change} className={`${inputClass} font-normal`} />
                {fieldError('description')}
            </label>

            <label className="font-semibold">
                Compétences obligatoires, séparées par des virgules
                <input name="requiredSkills" placeholder="Java, Spring Boot, MySQL" value={form.requiredSkills} onChange={change} className={`${inputClass} font-normal`} />
                {fieldError('requiredSkills')}
            </label>

            <label className="font-semibold">
                Compétences souhaitées, séparées par des virgules
                <input name="optionalSkills" placeholder="React, Docker" value={form.optionalSkills} onChange={change} className={`${inputClass} font-normal`} />
                {fieldError('optionalSkills')}
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
                <label className="font-semibold">
                    Années d'expérience
                    <input name="requiredExperience" type="number" min="0" max="50" value={form.requiredExperience} onChange={change} className={`${inputClass} font-normal`} />
                    {fieldError('requiredExperience')}
                </label>

                <label className="font-semibold">
                    Niveau d'études
                    <select name="requiredEducation" value={form.requiredEducation} onChange={change} className={`${inputClass} font-normal`}>
                        {Object.entries(educationLabels).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                        ))}
                    </select>
                    {fieldError('requiredEducation')}
                </label>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
                <button disabled={busy} className="bg-pine px-5 py-3 font-semibold text-white hover:bg-muted">
                    {job ? 'Enregistrer les modifications' : "Créer l'offre"}
                </button>
                {job && (
                    <button type="button" onClick={remove} disabled={busy} className="border border-red-800 px-5 py-3 font-semibold text-red-800 hover:bg-red-100">
                        Supprimer
                    </button>
                )}
            </div>
        </form>
    )
}