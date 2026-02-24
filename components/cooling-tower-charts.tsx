'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  AreaChart,
  Area,
} from 'recharts'
import type { CoolingTowerResult } from '@/lib/cooling-tower-calc'

interface CoolingTowerChartsProps {
  result: CoolingTowerResult
}

export function CoolingTowerCharts({ result }: CoolingTowerChartsProps) {
  const customTooltipStyle = {
    backgroundColor: '#111827',
    border: '1px solid #1e3a5f',
    borderRadius: '6px',
    color: '#e2e8f0',
    fontSize: '12px',
  }

  // Operating line vs Saturation curve
  const profileData = result.temperatureProfile.map((p) => ({
    waterTemp: p.waterTemp.toFixed(1),
    'Entalpia aire': p.airEnthalpy.toFixed(1),
    'Entalpia sat.': p.satEnthalpy.toFixed(1),
  }))

  // Water balance
  const waterBalanceData = [
    { name: 'Evaporacion', value: result.evaporationRate * 3600, fill: '#0ea5e9' },
    { name: 'Arrastre', value: result.driftLoss * 3600, fill: '#94a3b8' },
    { name: 'Purga', value: result.blowdownRate * 3600, fill: '#f59e0b' },
  ]

  // Temperature comparison
  const tempCompareData = [
    {
      name: 'T agua in',
      value: result.coolingRange + result.approach + (result.wetBulbTemp - 273.15),
      fill: '#ef4444',
    },
    {
      name: 'T agua out',
      value: result.approach + (result.wetBulbTemp - 273.15),
      fill: '#0ea5e9',
    },
    {
      name: 'T bulbo humedo',
      value: result.wetBulbTemp - 273.15,
      fill: '#00d4aa',
    },
    {
      name: 'T aire out',
      value: result.airTout - 273.15,
      fill: '#f59e0b',
    },
  ]

  // Fill height enthalpy driving force
  const drivingForceData = result.temperatureProfile.map((p) => ({
    height: (p.height * result.fillHeight).toFixed(2),
    drivingForce: Math.max(p.satEnthalpy - p.airEnthalpy, 0).toFixed(2),
  }))

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Operating Line vs Saturation Curve */}
      <Card className="bg-card border-border md:col-span-2">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Diagrama de Merkel - Linea de Operacion vs. Curva de Saturacion
          </CardTitle>
        </CardHeader>
        <CardContent className="px-2 pb-3">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={profileData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
              <XAxis
                dataKey="waterTemp"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                label={{
                  value: 'Temperatura del agua (C)',
                  position: 'insideBottom',
                  offset: -5,
                  fill: '#94a3b8',
                  fontSize: 11,
                }}
              />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                label={{
                  value: 'Entalpia (kJ/kg)',
                  angle: -90,
                  position: 'insideLeft',
                  fill: '#94a3b8',
                  fontSize: 11,
                }}
              />
              <Tooltip contentStyle={customTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
              <Line
                type="monotone"
                dataKey="Entalpia sat."
                stroke="#00d4aa"
                strokeWidth={2}
                dot={false}
                name="Curva de saturacion"
              />
              <Line
                type="monotone"
                dataKey="Entalpia aire"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={false}
                name="Linea de operacion"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Temperature Comparison */}
      <Card className="bg-card border-border">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Comparacion de Temperaturas
          </CardTitle>
        </CardHeader>
        <CardContent className="px-2 pb-3">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={tempCompareData} barCategoryGap="15%">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} unit=" C" />
              <Tooltip contentStyle={customTooltipStyle} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {tempCompareData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Driving Force Profile */}
      <Card className="bg-card border-border">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Fuerza Impulsora vs. Altura de Relleno
          </CardTitle>
        </CardHeader>
        <CardContent className="px-2 pb-3">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={drivingForceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
              <XAxis
                dataKey="height"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                label={{
                  value: 'Altura (m)',
                  position: 'insideBottom',
                  offset: -5,
                  fill: '#94a3b8',
                  fontSize: 11,
                }}
              />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} unit=" kJ/kg" />
              <Tooltip contentStyle={customTooltipStyle} />
              <Area
                type="monotone"
                dataKey="drivingForce"
                stroke="#00d4aa"
                fill="#00d4aa"
                fillOpacity={0.2}
                strokeWidth={2}
                name="Fuerza impulsora"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Water Balance */}
      <Card className="bg-card border-border md:col-span-2">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Balance de Agua (kg/h)
          </CardTitle>
        </CardHeader>
        <CardContent className="px-2 pb-3">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={waterBalanceData} layout="vertical" barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
              <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} unit=" kg/h" />
              <YAxis dataKey="name" type="category" tick={{ fill: '#94a3b8', fontSize: 11 }} width={90} />
              <Tooltip contentStyle={customTooltipStyle} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {waterBalanceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
