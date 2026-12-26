// Textes affichés pour les niveaux d'études du backend
export const educationLabels = {
    NONE: 'Aucun niveau exigé',
    BAC: 'Bac',
    BAC_2: 'Bac+2 (DUT, BTS)',
    BAC_3: 'Bac+3 (licence)',
    BAC_5: 'Bac+5 (master, ingénieur)',
    DOCTORATE: 'Doctorat',
}
export function readable(text) {
    return text
        .replace(/BAC_(\d)/g, 'Bac+$1')
        .replace(/\bBAC\b/g, 'Bac')
        .replace(/\bDOCTORATE\b/g, 'Doctorat')
        .replace(/\bNONE\b/g, 'sans diplôme')
}