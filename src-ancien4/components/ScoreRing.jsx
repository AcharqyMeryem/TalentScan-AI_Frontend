// Anneau du score, dessiné en SVG. pathLength="100" permet de compter en pourcentage.
export default function ScoreRing({ score }) {
  return (
    <div className="relative mx-auto size-48">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r="44" fill="none" strokeWidth="10" className="stroke-[#3a3a3a]" />
        <circle cx="50" cy="50" r="44" fill="none" strokeWidth="10" pathLength="100" strokeDasharray={`${score} 200`} className="score-ring stroke-rouge-vif" />
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center">
        <strong className="text-6xl leading-none font-extrabold">{score}</strong>sur 100
      </p>
    </div>
  )
}
