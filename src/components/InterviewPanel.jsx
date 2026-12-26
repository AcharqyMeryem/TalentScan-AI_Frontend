import { useState } from 'react'
import OnSiteInvite from './OnSiteInvite.jsx'
import VideoInterview from './VideoInterview.jsx'

// Deux façons d'inviter un candidat : en vidéo ou sur place
export default function InterviewPanel({ candidateId, analysis, jobTitle, onChanged }) {
  const [mode, setMode] = useState('video')
  return (
    <>
      <div className="mb-5 flex flex-wrap gap-x-6 gap-y-2" role="radiogroup" aria-label="Type d'entretien">
        {[['video', 'En vidéo'], ['onsite', 'Sur place']].map(([value, label]) => (
          <label key={value} className="flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold">
            <input type="radio" name="mode" checked={mode === value} onChange={() => setMode(value)} className="size-5 accent-bleu" />{label}
          </label>
        ))}
      </div>
      {mode === 'video'
        ? <VideoInterview candidateId={candidateId} analysis={analysis} jobTitle={jobTitle} onChanged={onChanged} />
        : <OnSiteInvite analysis={analysis} jobTitle={jobTitle} />}
    </>
  )
}
