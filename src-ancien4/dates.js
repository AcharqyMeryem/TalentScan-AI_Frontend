// Date minimale d'un champ calendrier : maintenant, au format attendu
export function nowForInput() {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 16)
}

// "2027-01-11T10:00:00" devient "10:00"
export function formatTime(value) {
  return new Date(value).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

// "2027-01-11T10:00:00" devient "lundi 11 janvier"
export function formatDay(value) {
  return new Date(value).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
}

// "2027-01-11T10:00:00" devient "lundi 11 janvier 2027 à 10:00"
export function formatDate(value) {
  const day = new Date(value).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return `${day} à ${formatTime(value)}`
}

// Donne "aujourd'hui", "demain" ou "lundi 11 janvier"
export function nearDay(value) {
  const day = new Date(value).toDateString()
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  if (day === new Date().toDateString()) return "aujourd'hui"
  if (day === tomorrow.toDateString()) return 'demain'
  return formatDay(value)
}
