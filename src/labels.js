// Textes affichés pour les niveaux d'études du backend
export const educationLabels = {
  NONE: 'Aucun niveau exigé',
  BAC: 'Bac',
  BAC_2: 'Bac+2 (DUT, BTS)',
  BAC_3: 'Bac+3 (licence)',
  BAC_5: 'Bac+5 (master, ingénieur)',
  DOCTORATE: 'Doctorat',
}

// Remplace les codes du backend dans une phrase : "niveau BAC_2" devient "niveau Bac+2"
export function readable(text) {
  return text
    .replace(/BAC_(\d)/g, 'Bac+$1')
    .replace(/\bBAC\b/g, 'Bac')
    .replace(/\bDOCTORATE\b/g, 'Doctorat')
    .replace(/\bNONE\b/g, 'sans diplôme')
}

// Traduit le score en niveau de correspondance. Ce n'est pas une décision d'embauche.
export function matchLevel(score) {
  if (score >= 75) return 'Forte correspondance'
  if (score >= 50) return 'Correspondance partielle'
  return 'Correspondance faible'
}

// Barème appliqué par MatchingService dans le backend.
// "name" est le nom du critère renvoyé par le backend.
export const criteria = [
  { name: 'Compétences obligatoires', points: 50, color: '#2563eb' },
  { name: 'Expérience pertinente', points: 25, color: '#6f80fa' },
  { name: 'Compétences souhaitées', points: 15, color: '#22c3d6' },
  { name: 'Formation', points: 10, color: '#93e2d8' },
]
