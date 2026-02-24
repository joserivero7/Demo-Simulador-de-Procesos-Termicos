'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import type { HeatExchangerResult } from '@/lib/heat-exchanger-calc'

interface HeatExchangerChartsProps {
  result: HeatExchangerResult
}

export function HeatExchangerCharts({ result }: HeatExchangerChartsProps) {
  const tempData = [
    {
      name: 'Entrada',
      Caliente: result.hotTin - 273.15,
      Frio: result.coldTin - 273.15,
    },
    {
      name: 'Salida',
      Caliente: result.hotTout - 273.15,
      Frio: result.coldTout - 273.15,
    },
  ]

  const htcData = [
    { name: 'hi (Tubos)', value: result.hi, fill: '#0ea5e9' },
    { name: 'ho (Coraza)', value: result.ho, fill: '#ef4444' },
    { name: 'Uo (Global)', value: result.Uo, fill: '#00d4aa' },
    { name: 'Uc (Limpio)', value: result.Uc, fill: '#f59e0b' },
  ]

  const pressureData = [
    { name: 'Tubos', value: result.deltaPTube / 1000, fill: '#0ea5e9' },
    { name: 'Coraza', value: result.deltaPShell / 1000, fill: '#ef4444' },
  ]

  const effectivenessData = [
    {
      name: 'Efectividad',
      value: Math.min(result.effectiveness * 100, 100),
      fill: '#00d4aa',
    },
  ]

  const resistanceData = [
    { name: 'hi (tubo)', value: result.hi > 0 ? 1 / result.hi : 0 },
    { name: 'ho (coraza)', value: result.ho > 0 ? 1 / result.ho : 0 },
    { name: 'Pared', value: result.Uc > 0 && result.hi > 0 && result.ho > 0 ? 1 / result.Uc - 1 / result.hi - 1 / result.ho : 0 },
    { name: 'Fouling', value: result.Uo > 0 && result.Uc > 0 ? 1 / result.Uo - 1 / result.Uc : 0 },
  ].filter(d => d.value > 0)

  const RESISTANCE_COLORS = ['#0ea5e9', '#ef4444', '#94a3b8', '#f59e0b']

  const customTooltipStyle = {
    backgroundColor: '#111827',
    border: '1px solid #1e3a5f',
    borderRadius: '6px',
    color: '#e2e8f0',
    fontSize: '12px',
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Temperature Profile */}
      <Card className="bg-card border-border">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Perfil de Temperaturas
          </CardTitle>
        </CardHeader>
        <CardContent className="px-2 pb-3">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={tempData} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} unit=" C" />
              <Tooltip contentStyle={customTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
              <Bar dataKey="Caliente" fill="#ef4444" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Frio" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* HTC Comparison */}
      <Card className="bg-card border-border">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Coeficientes de Transferencia
          </CardTitle>
        </CardHeader>
        <CardContent className="px-2 pb-3">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={htcData} layout="vertical" barCategoryGap="15%">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
              <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} unit=" W/(m2K)" />
              <YAxis dataKey="name" type="category" tick={{ fill: '#94a3b8', fontSize: 10 }} width={80} />
              <Tooltip contentStyle={customTooltipStyle} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {htcData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Pressure Drop */}
      <Card className="bg-card border-border">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Caida de Presion (kPa)
          </CardTitle>
        </CardHeader>
        <CardContent className="px-2 pb-3">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={pressureData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} unit=" kPa" />
              <Tooltip contentStyle={customTooltipStyle} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {pressureData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Thermal Resistance Distribution */}
      <Card className="bg-card border-border">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Distribucion de Resistencias Termicas
          </CardTitle>
        </CardHeader>
        <CardContent className="px-2 pb-3 flex items-center justify-center">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={resistanceData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={85}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
              >
                {resistanceData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={RESISTANCE_COLORS[index % RESISTANCE_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip contentStyle={customTooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
