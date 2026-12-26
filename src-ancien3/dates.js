// Date minimale d'un champ calendrier : maintenant, au format attendu
export function nowForInput() {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 16)
}

// "2027-01-11T10:00:00" devient "lundi 11 janvier 2027 à 10:00"
export function formatDate(value) {
  const date = new Date(value)
  const day = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const time = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  return `${day} à ${time}`
}
