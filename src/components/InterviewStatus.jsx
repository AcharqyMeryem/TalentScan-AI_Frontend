import { CalendarClock, CircleCheck, CircleX, Clock } from 'lucide-react'

const statuses = {
  PENDING: { label: 'Sans réponse', icon: Clock },
  CONFIRMED: { label: 'Confirmé', icon: CircleCheck },
  DECLINED: { label: 'Refusé', icon: CircleX },
  RESCHEDULED: { label: 'Reprogrammé', icon: CalendarClock },
}

export default function InterviewStatus({ status }) {
  const { label, icon: Icon } = statuses[status]
  return <span className="inline-flex items-center gap-2 font-semibold whitespace-nowrap"><Icon size={18} />{label}</span>
}
