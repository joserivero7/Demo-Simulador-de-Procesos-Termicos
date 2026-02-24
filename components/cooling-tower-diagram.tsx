'use client'

import { type CoolingTowerResult } from '@/lib/cooling-tower-calc'

interface CoolingTowerDiagramProps {
  result?: CoolingTowerResult | null
}

export function CoolingTowerDiagram({ result }: CoolingTowerDiagramProps) {
  const hotWaterIn = result
    ? (result.coolingRange + result.approach + (result.wetBulbTemp - 273.15)).toFixed(1)
    : '---'
  const coldWaterOut = result
    ? (result.approach + (result.wetBulbTemp - 273.15)).toFixed(1)
    : '---'
  const airIn = result ? (result.wetBulbTemp - 273.15 + 5).toFixed(1) : '---'
  const airOut = result ? (result.airTout - 273.15).toFixed(1) : '---'

  return (
    <svg viewBox="0 0 500 420" className="w-full h-auto">
      {/* Background */}
      <rect x="0" y="0" width="500" height="420" rx="8" fill="#111827" />

      {/* Tower body */}
      <path
        d="M140,60 L120,340 L380,340 L360,60 Z"
        fill="#1e293b"
        stroke="#1e3a5f"
        strokeWidth="2"
      />

      {/* Fill section (packing) */}
      <rect x="135" y="160" width="230" height="100" fill="#1e3a5f" opacity="0.5" rx="2" />
      {/* Fill pattern */}
      {Array.from({ length: 8 }).map((_, i) => (
        <line
          key={`fh-${i}`}
          x1="140"
          y1={165 + i * 12}
          x2="360"
          y2={165 + i * 12}
          stroke="#00d4aa"
          strokeWidth="1"
          opacity="0.3"
        />
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <line
          key={`fv-${i}`}
          x1={155 + i * 40}
          y1="160"
          x2={155 + i * 40}
          y2="260"
          stroke="#00d4aa"
          strokeWidth="1"
          opacity="0.3"
        />
      ))}
      <text x="250" y="215" textAnchor="middle" fill="#00d4aa" fontSize="10" opacity="0.7">
        RELLENO
      </text>

      {/* Water distribution (top) */}
      <line x1="155" y1="140" x2="345" y2="140" stroke="#0ea5e9" strokeWidth="2" />
      {[170, 210, 250, 290, 330].map((x, i) => (
        <g key={`drop-${i}`}>
          <line x1={x} y1="140" x2={x} y2="155" stroke="#0ea5e9" strokeWidth="1.5" />
          <circle cx={x} cy="157" r="2" fill="#0ea5e9" />
        </g>
      ))}

      {/* Basin */}
      <rect x="110" y="340" width="280" height="30" rx="4" fill="#1e3a5f" stroke="#1e3a5f" strokeWidth="2" />
      {/* Water in basin */}
      <rect x="115" y="350" width="270" height="15" rx="2" fill="#0ea5e9" opacity="0.3" />

      {/* Fan at top */}
      <ellipse cx="250" cy="55" rx="60" ry="12" fill="none" stroke="#94a3b8" strokeWidth="2" />
      <line x1="250" y1="30" x2="250" y2="55" stroke="#94a3b8" strokeWidth="2" />
      <circle cx="250" cy="28" r="6" fill="#94a3b8" />
      {/* Fan blades */}
      <path d="M244,28 Q250,20 256,28 Q250,36 244,28Z" fill="#64748b" />
      <path d="M247,22 Q250,28 253,22 Q250,16 247,22Z" fill="#64748b" transform="rotate(90 250 28)" />

      {/* Motor */}
      <rect x="240" y="10" width="20" height="14" rx="3" fill="#64748b" stroke="#94a3b8" strokeWidth="1" />

      {/* Hot water inlet (top left) */}
      <line x1="60" y1="130" x2="155" y2="130" stroke="#ef4444" strokeWidth="3" />
      <line x1="155" y1="130" x2="155" y2="140" stroke="#ef4444" strokeWidth="3" />
      <polygon points="140,127 155,130 140,133" fill="#ef4444" />

      {/* Cold water outlet (bottom right) */}
      <line x1="350" y1="355" x2="440" y2="355" stroke="#0ea5e9" strokeWidth="3" />
      <polygon points="425,352 440,355 425,358" fill="#0ea5e9" />

      {/* Air inlet (sides) */}
      <line x1="60" y1="280" x2="125" y2="280" stroke="#f59e0b" strokeWidth="2" strokeDasharray="6 3" />
      <polygon points="110,277 125,280 110,283" fill="#f59e0b" />
      <line x1="375" y1="280" x2="440" y2="280" stroke="#f59e0b" strokeWidth="2" strokeDasharray="6 3" />
      <polygon points="390,277 375,280 390,283" fill="#f59e0b" />

      {/* Air outlet (top) */}
      <line x1="250" y1="0" x2="250" y2="10" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 2" />
      <polygon points="247,5 250,0 253,5" fill="#f59e0b" />

      {/* Temperature labels */}
      {/* Hot water in */}
      <rect x="8" y="108" width="80" height="22" rx="4" fill="#ef444433" stroke="#ef4444" strokeWidth="1" />
      <text x="48" y="123" textAnchor="middle" fill="#fca5a5" fontSize="11" fontFamily="monospace">
        {hotWaterIn} C
      </text>
      <text x="48" y="105" textAnchor="middle" fill="#94a3b8" fontSize="9">
        Agua caliente
      </text>

      {/* Cold water out */}
      <rect x="420" y="340" width="75" height="22" rx="4" fill="#0ea5e933" stroke="#0ea5e9" strokeWidth="1" />
      <text x="457" y="355" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontFamily="monospace">
        {coldWaterOut} C
      </text>
      <text x="457" y="375" textAnchor="middle" fill="#94a3b8" fontSize="9">
        Agua fria
      </text>

      {/* Air in label */}
      <rect x="6" y="263" width="70" height="18" rx="3" fill="#f59e0b33" stroke="#f59e0b" strokeWidth="1" />
      <text x="41" y="276" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">
        {airIn} C
      </text>
      <text x="41" y="258" textAnchor="middle" fill="#94a3b8" fontSize="8">
        Aire entrada
      </text>

      {/* Air out label */}
      <rect x="270" y="0" width="70" height="18" rx="3" fill="#f59e0b33" stroke="#f59e0b" strokeWidth="1" />
      <text x="305" y="13" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">
        {airOut} C
      </text>

      {/* Legend */}
      <rect x="14" y="392" width="8" height="8" rx="2" fill="#ef4444" />
      <text x="26" y="400" fill="#94a3b8" fontSize="9">Agua caliente</text>
      <rect x="120" y="392" width="8" height="8" rx="2" fill="#0ea5e9" />
      <text x="132" y="400" fill="#94a3b8" fontSize="9">Agua fria</text>
      <rect x="210" y="392" width="8" height="8" rx="2" fill="#f59e0b" />
      <text x="222" y="400" fill="#94a3b8" fontSize="9">Aire</text>
    </svg>
  )
}
