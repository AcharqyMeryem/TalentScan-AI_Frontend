const statuses = {
  PENDING: { label: 'En attente', color: 'bg-marker' },
  CONFIRMED: { label: 'Confirmé', color: 'bg-leaf' },
  DECLINED: { label: 'Refusé', color: 'bg-red-100 text-red-900' },
  RESCHEDULED: { label: 'Reprogrammé', color: 'bg-rose' },
}

export default function InterviewStatus({ status }) {
  const { label, color } = statuses[status]
  return <span className={`inline-block rounded-full px-3 py-1 text-base whitespace-nowrap ${color}`}>{label}</span>
}
