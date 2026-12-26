import { CalendarClock, CircleCheck, CircleX, Clock } from 'lucide-react'

const statuses = {
  PENDING: { label: 'Sans réponse', icon: Clock },
  CONFIRMED: { label: 'Confirmé', icon: CircleCheck },
  DECLINED: { label: 'Refusé', icon: CircleX, refused: true },
  RESCHEDULED: { label: 'Reprogrammé', icon: CalendarClock },
}

export default function InterviewStatus({ status, onDark = false }) {
  const { label, icon: Icon, refused } = statuses[status]
  const color = !refused ? '' : onDark ? 'text-rouge-vif' : 'text-rouge'
  return (
    <span className={`inline-flex items-center gap-2 font-semibold whitespace-nowrap ${color}`}>
      <Icon size={18} />{label}
    </span>
  )
}
