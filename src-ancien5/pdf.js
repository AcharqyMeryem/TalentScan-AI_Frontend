import { matchLevel, readable } from './labels.js'

const NOIR = [13, 13, 13]
const ROUGE = [210, 20, 27]
const INK = [17, 17, 17]
const MUTED = [92, 92, 92]

// La police du PDF ne connaît pas certains caractères : on les remplace
function clean(text) {
  return String(text)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u202f\u00a0]/g, ' ')
    .replace(/[\u2192\u25cf\u25aa]/g, '-')
}

// Crée et télécharge la synthèse d'un candidat
export async function downloadReport(report, jobTitle) {
  const { jsPDF } = await import('jspdf') // chargé seulement quand on en a besoin
  const { analysis, match } = report
  const name = analysis.fullName ?? report.cvFileName
  const doc = new jsPDF() // A4, en millimètres
  const left = 20
  const width = 170
  let y = 20

  function write(text, { size = 11, color = INK, bold = false, indent = 0, gap = 2 } = {}) {
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    doc.setFontSize(size)
    doc.setTextColor(...color)
    const lineHeight = size * 0.48
    for (const line of doc.splitTextToSize(clean(text), width - indent)) {
      if (y > 275) {
        doc.addPage()
        y = 20
      }
      doc.text(line, left + indent, y)
      y += lineHeight
    }
    y += gap
  }

  function section(title) {
    if (y > 255) {
      doc.addPage()
      y = 20
    }
    y += 4
    write(title, { size: 13, color: ROUGE, bold: true, gap: 1.5 })
  }

  // Bandeau noir : nom à gauche, score à droite
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(21)
  const nameLines = doc.splitTextToSize(clean(name), 125)
  const bandHeight = 34 + nameLines.length * 9
  doc.setFillColor(...NOIR)
  doc.rect(0, 0, 210, bandHeight, 'F')
  doc.setTextColor(255, 255, 255)
  doc.text(nameLines, left, 28)
  doc.setFontSize(34)
  doc.text(String(match.score), 190, 29, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text('sur 100', 190, 35, { align: 'right' })
  doc.text('Synthèse de candidature', left, 17)
  doc.text(doc.splitTextToSize(clean(jobTitle), 125)[0], left, bandHeight - 8)

  y = bandHeight + 10
  if (analysis.email) write(`E-mail : ${analysis.email}`, { gap: 0 })

  section(`${matchLevel(match.score)} : ${match.score} sur 100`)
  for (const item of match.criteria) {
    write(`${item.name} : ${item.points.toLocaleString('fr-FR')} / ${item.maxPoints} (${readable(item.detail)})`, { indent: 3, gap: 1 })
  }

  section('Résumé du profil')
  write(analysis.summary)

  if (match.matchedSkills.length > 0) {
    section('Compétences démontrées dans le CV')
    for (const item of match.matchedSkills) {
      write(item.skill, { bold: true, indent: 3, gap: 0 })
      write(item.evidence ? `« ${item.evidence} »` : 'Compétence citée dans le CV.', { indent: 3, color: MUTED })
    }
  }
  if (match.unprovenSkills.length > 0) {
    section("Non démontré dans le CV, à aborder en entretien")
    write(match.unprovenSkills.join(', '), { indent: 3 })
  }
  if (analysis.strengths.length > 0) {
    section('Points forts')
    analysis.strengths.forEach((item) => write(`- ${item}`, { indent: 3, gap: 1 }))
  }
  if (analysis.experiences.length > 0) {
    section('Expériences')
    for (const item of analysis.experiences) {
      write([item.title, item.company, item.period].filter(Boolean).join(', '), { indent: 3, gap: 1 })
    }
  }
  if (analysis.education.length > 0) {
    section('Formation')
    for (const item of analysis.education) {
      write([item.degree, item.school, item.year].filter(Boolean).join(', '), { indent: 3, gap: 1 })
    }
  }

  y += 6
  write("Cette synthèse aide à décider. Elle s'appuie sur une analyse par IA du CV et peut contenir des erreurs. La décision revient au recruteur.", { size: 9, color: MUTED })

  const fileName = name.normalize('NFD').replace(/[^a-zA-Z0-9]+/g, '_')
  doc.save(`Synthese_${fileName}.pdf`)
}
