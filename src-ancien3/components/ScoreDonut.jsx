import { useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'

// Du plus clair (score faible) au plus foncé (score élevé)
const colors = ['#ecd3d8', '#d59bab', '#a94d6a', '#6e1f38']

export default function ScoreDonut({ distribution, average }) {
  const [active, setActive] = useState(null) // tranche survolée
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const total = distribution.reduce((sum, item) => sum + item.count, 0)
  // Sans candidat analysé, on dessine un anneau vide
  const data = total === 0 ? [{ label: 'vide', count: 1 }] : distribution

  return (
    <div>
      <div className="relative mx-auto h-72 max-w-sm">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="label"
              innerRadius="66%"
              outerRadius="94%"
              startAngle={90}
              endAngle={-270}
              stroke="#ffffff"
              strokeWidth={3}
              isAnimationActive={!reduceMotion}
              animationDuration={1100}
              onMouseEnter={(_, index) => total > 0 && setActive(index)}
              onMouseLeave={() => setActive(null)}
            >
              {data.map((item, index) => (
                <Cell
                  key={item.label}
                  fill={total === 0 ? '#f3e4e7' : colors[index]}
                  opacity={active === null || active === index ? 1 : 0.35}
                  style={{ transition: 'opacity 0.2s', outline: 'none' }}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-title text-6xl font-bold text-wine">
            {active !== null ? distribution[active].count : average === null ? '–' : average.toLocaleString('fr-FR')}
          </span>
          <span className="text-base text-muted">
            {active !== null ? `score de ${distribution[active].label}` : 'score moyen sur 100'}
          </span>
        </div>
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-2">
        {distribution.map((item, index) => (
          <li
            key={item.label}
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
            className="flex items-center gap-2 rounded-lg bg-ground px-3 py-2"
          >
            <span className="size-4 rounded" style={{ background: colors[index] }} />
            <span className="flex-1 text-base">{item.label.replace('-', ' à ')}</span>
            <strong className="font-semibold">{item.count}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}
