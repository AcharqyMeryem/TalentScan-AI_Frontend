// Barre de score. À partir de 75, elle devient rouge.
export default function ScoreBar({ score }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-[#e6e6e6]">
      <div className={`h-full ${score >= 75 ? 'bg-rouge' : 'bg-ink'}`} style={{ width: `${score}%` }} />
    </div>
  )
}
