// Titre d'une page, avec une phrase dessous et un bouton à droite
export default function PageTitle({ title, text, children }) {
  return (
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1>{title}</h1>
        <p className="mt-1 text-muted first-letter:uppercase">{text}</p>
      </div>
      {children}
    </div>
  )
}
