import { useEffect, useRef, useState } from 'react'
const COMPANY = 'TalentScan'
const RECRUITER = 'Prénom Nom'
const inputClass = 'mt-1 w-full border border-muted bg-white px-3 py-2.5 font-normal'

// Date minimale du calendrier : maintenant, au format attendu par le champ
function nowForInput() {
    const now = new Date()
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
    return now.toISOString().slice(0, 16)
}

function formatDate(value) {
    if (!value) return '[date à choisir]'
    const date = new Date(value)
    const day = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    const time = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    return `${day} à ${time}`
}

export default function InviteDialog({ report, jobTitle, onClose }) {
    const { analysis, match } = report
    const dialogRef = useRef(null)
    const [email, setEmail] = useState(analysis.email ?? '')
    const [date, setDate] = useState('')
    const [place, setPlace] = useState('')
    const [minDate] = useState(nowForInput)

    // Ouvre la fenêtre par-dessus la page
    useEffect(() => {
        dialogRef.current.showModal()
    }, [])

    const subject = `${COMPANY} : entretien pour le poste de ${jobTitle}`
    const message = [
        `Bonjour ${analysis.fullName ?? ''}`.trim() + ',',
        `Je suis ${RECRUITER}, de l'équipe de recrutement de ${COMPANY}. Nous avons étudié votre CV pour le poste de ${jobTitle} et nous aimerions vous rencontrer pour parler de votre parcours.`,
        `Date : ${formatDate(date)}\nLieu : ${place.trim() || '[lieu à préciser]'}`,
        'Cette date vous convient-elle ? Répondez simplement à cet e-mail pour confirmer ou proposer un autre moment.',
        `Cordialement,\n${RECRUITER}\n${COMPANY}`,
    ].join('\n\n')
    function openMail(event) {
        event.preventDefault()
        const to = encodeURIComponent(email.trim())
        const su = encodeURIComponent(subject)
        const body = encodeURIComponent(message.replaceAll('\n', '\r\n'))

        if (event.nativeEvent.submitter.value === 'gmail') {
            window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${su}&body=${body}`, '_blank', 'noopener')
        } else {
            window.location.href = `mailto:${to}?subject=${su}&body=${body}`
        }
    }

    return (
        <dialog
            ref={dialogRef}
            onClose={onClose}
            aria-labelledby="invite-title"
            className="m-auto w-full max-w-5xl bg-white text-pine backdrop:bg-pine/60"
        >
            <div className="flex flex-col md:flex-row">
                <section className="bg-mist p-7 md:w-80 md:shrink-0">
                    <h2 className="text-2xl font-bold">{analysis.fullName ?? report.cvFileName}</h2>
                    <p className="text-muted">{jobTitle}</p>
                    <p className="mt-5"><span className="font-title text-5xl font-semibold">{match.score}</span> sur 100</p>
                    <h3 className="mt-5 font-semibold">Démontré dans le CV</h3>
                    <p>{match.matchedSkills.map((item) => item.skill).join(', ') || 'Aucune compétence demandée'}</p>
                    {match.unprovenSkills.length > 0 && (
                        <>
                            <h3 className="mt-4 font-semibold">À aborder en entretien</h3>
                            <p>{match.unprovenSkills.join(', ')}</p>
                        </>
                    )}
                </section>

                <form onSubmit={openMail} className="flex min-w-0 flex-1 flex-col gap-4 p-7">
                    <h2 id="invite-title" className="text-2xl font-bold">Inviter à l'entretien</h2>

                    <label className="font-semibold">
                        E-mail du candidat
                        <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} />
                    </label>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="font-semibold">
                            Date et heure
                            <input type="datetime-local" required min={minDate} value={date} onChange={(event) => setDate(event.target.value)} className={inputClass} />
                        </label>
                        <label className="font-semibold">
                            Lieu
                            <input required placeholder="Adresse du bureau" value={place} onChange={(event) => setPlace(event.target.value)} className={inputClass} />
                        </label>
                    </div>

                    <div>
                        <h3 className="font-semibold">Aperçu du message</h3>
                        <p className="mt-1 max-h-64 overflow-y-auto border border-line p-4 text-base whitespace-pre-line">{message}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button value="mail" className="bg-pine px-5 py-3 font-semibold text-white hover:bg-muted">Envoyer un e-mail</button>
                        <button value="gmail" className="border border-pine px-5 py-3 font-semibold hover:bg-mist">Ouvrir dans Gmail</button>
                        <button type="button" onClick={() => dialogRef.current.close()} className="px-3 py-3 font-semibold underline">Fermer</button>
                    </div>
                    <p className="text-base text-muted">Votre messagerie s'ouvre avec ce message. Rien n'est envoyé sans vous.</p>
                </form>
            </div>
        </dialog>
    )
}