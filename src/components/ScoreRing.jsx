// Anneau du score. Le remplissage est animé dans index.css.
export default function ScoreRing({ score, size, children }) {
  return (
    <span className="score-ring grid shrink-0 place-items-center rounded-full" style={{ '--score': score ?? 0, width: size, height: size }}>
      <span className="grid size-[80%] place-content-center rounded-full bg-white text-center leading-none font-bold" style={{ fontSize: size * 0.3 }}>
        {children}
      </span>
    </span>
  )
}
