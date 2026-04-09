export default function ScoreRing({ score, size = 80 }) {
  const radius  = (size - 10) / 2
  const circum  = 2 * Math.PI * radius
  const offset  = circum - (score / 100) * circum
  const colour  = score >= 75 ? '#8b5cf6' : score >= 50 ? '#f59e0b' : '#ef4444'

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="#1f2937" strokeWidth={8} />
        <circle
          cx={size/2} cy={size/2} r={radius}
          fill="none"
          stroke={colour}
          strokeWidth={8}
          strokeDasharray={circum}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <span className="absolute text-sm font-bold" style={{ color: colour }}>
        {Math.round(score)}%
      </span>
    </div>
  )
}
