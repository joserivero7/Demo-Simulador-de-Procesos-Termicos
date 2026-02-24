'use client'

import { type HeatExchangerResult } from '@/lib/heat-exchanger-calc'

interface HeatExchangerDiagramProps {
  result?: HeatExchangerResult | null
}

export function HeatExchangerDiagram({ result }: HeatExchangerDiagramProps) {
  const hotIn = result ? (result.hotTin - 273.15).toFixed(1) : '---'
  const hotOut = result ? (result.hotTout - 273.15).toFixed(1) : '---'
  const coldIn = result ? (result.coldTin - 273.15).toFixed(1) : '---'
  const coldOut = result ? (result.coldTout - 273.15).toFixed(1) : '---'

  return (
    <svg viewBox="0 0 600 320" className="w-full h-auto">
      {/* Background */}
      <rect x="0" y="0" width="600" height="320" rx="8" fill="#111827" />

      {/* Shell body */}
      <rect
        x="120"
        y="80"
        width="360"
        height="160"
        rx="80"
        fill="none"
        stroke="#1e3a5f"
        strokeWidth="3"
      />
      <rect
        x="120"
        y="80"
        width="360"
        height="160"
        rx="80"
        fill="#1e293b"
        opacity="0.5"
      />

      {/* Tubes inside shell */}
      {[110, 130, 150, 170, 190, 210].map((y, i) => (
        <line
          key={i}
          x1="160"
          y1={y}
          x2="440"
          y2={y}
          stroke="#0ea5e9"
          strokeWidth="2"
          opacity="0.6"
        />
      ))}

      {/* Baffles */}
      {[220, 300, 380].map((x, i) => (
        <line
          key={i}
          x1={x}
          y1={i % 2 === 0 ? 90 : 100}
          x2={x}
          y2={i % 2 === 0 ? 220 : 230}
          stroke="#94a3b8"
          strokeWidth="2"
          strokeDasharray="4 2"
        />
      ))}

      {/* Shell-side flow (hot - red arrows) */}
      {/* Inlet nozzle top */}
      <line x1="200" y1="40" x2="200" y2="80" stroke="#ef4444" strokeWidth="3" />
      <polygon points="195,55 200,40 205,55" fill="#ef4444" />
      {/* Outlet nozzle bottom */}
      <line x1="400" y1="240" x2="400" y2="280" stroke="#ef4444" strokeWidth="3" />
      <polygon points="395,265 400,280 405,265" fill="#ef4444" />

      {/* Shell flow path */}
      <path
        d="M200,80 C200,120 220,140 260,140 C300,100 340,100 380,140 C420,180 400,200 400,240"
        fill="none"
        stroke="#ef4444"
        strokeWidth="2"
        strokeDasharray="6 3"
        opacity="0.5"
      />

      {/* Tube-side flow (cold - blue arrows) */}
      {/* Inlet right */}
      <line x1="480" y1="160" x2="530" y2="160" stroke="#0ea5e9" strokeWidth="3" />
      <polygon points="495,155 480,160 495,165" fill="#0ea5e9" />
      {/* Outlet left */}
      <line x1="70" y1="160" x2="120" y2="160" stroke="#0ea5e9" strokeWidth="3" />
      <polygon points="85,155 70,160 85,165" fill="#0ea5e9" />

      {/* Temperature labels */}
      {/* Hot in */}
      <rect x="155" y="20" width="90" height="22" rx="4" fill="#ef444433" stroke="#ef4444" strokeWidth="1" />
      <text x="200" y="35" textAnchor="middle" fill="#fca5a5" fontSize="11" fontFamily="monospace">
        {hotIn} C
      </text>
      <text x="200" y="15" textAnchor="middle" fill="#94a3b8" fontSize="9">
        Caliente in
      </text>

      {/* Hot out */}
      <rect x="355" y="282" width="90" height="22" rx="4" fill="#ef444433" stroke="#ef4444" strokeWidth="1" />
      <text x="400" y="297" textAnchor="middle" fill="#fca5a5" fontSize="11" fontFamily="monospace">
        {hotOut} C
      </text>
      <text x="400" y="315" textAnchor="middle" fill="#94a3b8" fontSize="9">
        Caliente out
      </text>

      {/* Cold in */}
      <rect x="530" y="148" width="65" height="22" rx="4" fill="#0ea5e933" stroke="#0ea5e9" strokeWidth="1" />
      <text x="562" y="163" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontFamily="monospace">
        {coldIn} C
      </text>
      <text x="562" y="143" textAnchor="middle" fill="#94a3b8" fontSize="9">
        Frio in
      </text>

      {/* Cold out */}
      <rect x="5" y="148" width="65" height="22" rx="4" fill="#0ea5e933" stroke="#0ea5e9" strokeWidth="1" />
      <text x="37" y="163" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontFamily="monospace">
        {coldOut} C
      </text>
      <text x="37" y="143" textAnchor="middle" fill="#94a3b8" fontSize="9">
        Frio out
      </text>

      {/* Legend */}
      <rect x="14" y="280" width="8" height="8" rx="2" fill="#ef4444" />
      <text x="26" y="288" fill="#94a3b8" fontSize="9">Fluido caliente (coraza)</text>
      <rect x="14" y="295" width="8" height="8" rx="2" fill="#0ea5e9" />
      <text x="26" y="303" fill="#94a3b8" fontSize="9">Fluido frio (tubos)</text>
    </svg>
  )
}
