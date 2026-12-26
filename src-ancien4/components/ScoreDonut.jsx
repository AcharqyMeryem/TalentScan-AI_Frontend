import { useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'

// Du score le plus faible au plus élevé
const colors = ['#dcdcdc', '#9a9a9a', '#111111', '#d2141b']

export default function ScoreDonut({ distribution, average }) {
  const [active, setActive] = useState(null) // tranche survolée
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const total = distribution.reduce((sum, item) => sum + item.count, 0)
  // Sans candidat analysé, on dessine un anneau vide
  const data = total === 0 ? [{ label: 'vide', count: 1 }] : distribution

  return (
    <div>
      <div className="relative mx-auto h-52 max-w-xs">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="label"
              innerRadius="68%"
              outerRadius="96%"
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
                  fill={total === 0 ? '#e6e6e6' : colors[index]}
                  opacity={active === null || active === index ? 1 : 0.3}
                  style={{ transition: 'opacity 0.2s', outline: 'none' }}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <strong className="text-4xl leading-none font-extrabold">
            {active !== null ? distribution[active].count : average === null ? '–' : average.toLocaleString('fr-FR')}
          </strong>
          <span className="mt-1 text-sm text-muted">
            {active !== null ? `de ${distribution[active].label.replace('-', ' à ')}` : 'en moyenne'}
          </span>
        </div>
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-x-6">
        {distribution.map((item, index) => (
          <li
            key={item.label}
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
            className="flex items-center gap-2.5 border-t border-line py-2"
          >
            <span className="size-3.5 rounded-sm" style={{ background: colors[index] }} />
            <span className="flex-1">{item.label.replace('-', ' à ')}</span>
            <strong>{item.count}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}
