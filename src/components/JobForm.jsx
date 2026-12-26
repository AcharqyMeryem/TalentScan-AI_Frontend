import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import api, { errorMessage } from '../api.js'
import { criteria, educationLabels } from '../labels.js'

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

  // Petite fonction pour afficher l'erreur d'un champ
  const fieldError = (name) =>
    errors[name] && <span className="block text-erreur">{errors[name]}</span>

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-5">
      {message && <p role="alert" className="alert">{message}</p>}

      <label className="font-semibold">
        Titre du poste
        <input name="title" value={form.title} onChange={change} className="field" />
        {fieldError('title')}
      </label>

      <label className="font-semibold">
        Description
        <textarea name="description" rows="3" value={form.description} onChange={change} className="field" />
        {fieldError('description')}
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="font-semibold">
          Compétences obligatoires
          <input name="requiredSkills" placeholder="Java, Spring Boot, MySQL" value={form.requiredSkills} onChange={change} className="field" />
          {fieldError('requiredSkills')}
        </label>

        <label className="font-semibold">
          Compétences souhaitées
          <input name="optionalSkills" placeholder="React, Docker" value={form.optionalSkills} onChange={change} className="field" />
          {fieldError('optionalSkills')}
        </label>

        <label className="font-semibold">
          Années d'expérience
          <input name="requiredExperience" type="number" min="0" max="50" value={form.requiredExperience} onChange={change} className="field" />
          {fieldError('requiredExperience')}
        </label>

        <label className="font-semibold">
          Niveau d'études
          <select name="requiredEducation" value={form.requiredEducation} onChange={change} className="field">
            {Object.entries(educationLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          {fieldError('requiredEducation')}
        </label>
      </div>

      <p className="-mt-2 text-muted">Séparez les compétences par des virgules.</p>

      <section className="rounded-2xl bg-ciel p-5">
        <h3 className="mb-3">Comment le score est calculé</h3>
        <ul className="grid gap-x-1 gap-y-3 sm:grid-cols-[50fr_25fr_18fr_14fr]">
          {criteria.map(({ name, points, color }) => (
            <li key={name}>
              <div className="mb-2 h-3 rounded-full" style={{ background: color }} />
              <strong className="block">{points} points</strong>{name}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap justify-between gap-3">
        {job && (
          <button type="button" onClick={remove} disabled={busy} className="btn-soft">
            <Trash2 size={18} />Supprimer l'offre
          </button>
        )}
        <button disabled={busy} className="btn-main ml-auto">
          {job ? 'Enregistrer' : "Créer l'offre"}
        </button>
      </div>
    </form>
  )
}
