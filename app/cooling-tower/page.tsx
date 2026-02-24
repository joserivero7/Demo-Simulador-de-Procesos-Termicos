'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'

import {
  calculateCoolingTower,
  type CoolingTowerInput,
  type CoolingTowerResult,
  type CoolingTowerType,
  type DraftType,
  type FillType,
} from '@/lib/cooling-tower-calc'
import { generateCoolingTowerReport, type ReportConfig } from '@/lib/pdf-report'
import { CoolingTowerDiagram } from '@/components/cooling-tower-diagram'
import { CoolingTowerCharts } from '@/components/cooling-tower-charts'
import { ReportConfigDialog } from '@/components/report-config-dialog'

const defaultInput = {
  waterFlowRate: '50',
  waterTin: '42',
  waterTout: '30',
  airTdb: '32',
  airRH: '60',
  airPressure: '101.325',
  towerType: 'counter-current' as CoolingTowerType,
  draftType: 'mechanical-induced' as DraftType,
  fillType: 'film' as FillType,
  fillHeight: '3.0',
  towerCrossSection: '12',
  KaV_L: '1.5',
  fanPower: '45',
}

export default function CoolingTowerPage() {
  const [inputs, setInputs] = useState(defaultInput)
  const [result, setResult] = useState<CoolingTowerResult | null>(null)
  const [isCalculating, setIsCalculating] = useState(false)

  const updateInput = (key: string, value: string) => {
    setInputs((prev) => ({ ...prev, [key]: value }))
  }

  const handleCalculate = () => {
    setIsCalculating(true)
    try {
      const input: CoolingTowerInput = {
        waterFlowRate: parseFloat(inputs.waterFlowRate),
        waterTin: parseFloat(inputs.waterTin) + 273.15,
        waterTout: parseFloat(inputs.waterTout) + 273.15,
        airTdb: parseFloat(inputs.airTdb) + 273.15,
        airRH: parseFloat(inputs.airRH) / 100,
        airPressure: parseFloat(inputs.airPressure) * 1000,
        towerType: inputs.towerType,
        draftType: inputs.draftType,
        fillType: inputs.fillType,
        fillHeight: parseFloat(inputs.fillHeight),
        towerCrossSection: parseFloat(inputs.towerCrossSection),
        KaV_L: parseFloat(inputs.KaV_L),
        fanPower: parseFloat(inputs.fanPower),
      }

      const calcResult = calculateCoolingTower(input)
      setResult(calcResult)
      toast.success('Calculo completado exitosamente')
    } catch (err) {
      toast.error('Error en el calculo. Verifique los datos de entrada.')
      console.error(err)
    } finally {
      setIsCalculating(false)
    }
  }

  const handleReset = () => {
    setInputs(defaultInput)
    setResult(null)
    toast.info('Datos reiniciados')
  }

  const handleGenerateReport = (config: ReportConfig) => {
    if (!result) return
    generateCoolingTowerReport(result, config, {
      waterFlowRate: inputs.waterFlowRate,
      waterTout: inputs.waterTout,
      airTdb: inputs.airTdb,
      airRH: inputs.airRH,
      airPressure: inputs.airPressure,
      towerType: inputs.towerType === 'counter-current' ? 'Contracorriente' : 'Flujo cruzado',
      fillType: inputs.fillType === 'film' ? 'Pelicula' : inputs.fillType === 'splash' ? 'Salpicadura' : 'Goteo',
    })
    toast.success('Reporte PDF generado')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="flex items-center gap-4 px-6 py-3">
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Button>
          </Link>
          <Separator orientation="vertical" className="h-6" />
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-md bg-primary/20 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-primary" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M8 2v4M16 2v4M4 6h16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2z" />
                <path d="M8 10v6M12 10v6M16 10v6" />
                <path d="M2 20l4 2M22 20l-4 2" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-semibold text-foreground">
                Torre de Enfriamiento
              </h1>
              <p className="text-xs text-muted-foreground">
                Cooling Tower
              </p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Badge variant="outline" className="text-xs border-primary/30 text-primary">
              Merkel Method
            </Badge>
            <ReportConfigDialog onGenerate={handleGenerateReport} disabled={!result} />
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="border-border text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="mr-1 h-3 w-3" />
              Reset
            </Button>
            <Button
              size="sm"
              onClick={handleCalculate}
              disabled={isCalculating}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Play className="mr-1 h-3 w-3" />
              {isCalculating ? 'Calculando...' : 'Simular'}
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-4 p-4 h-[calc(100vh-57px)]">
        {/* Left Panel - Inputs */}
        <div className="w-full lg:w-[380px] flex-shrink-0 overflow-y-auto">
          <Tabs defaultValue="water" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-secondary">
              <TabsTrigger value="water" className="text-xs">Agua</TabsTrigger>
              <TabsTrigger value="air" className="text-xs">Aire</TabsTrigger>
              <TabsTrigger value="design" className="text-xs">Diseno</TabsTrigger>
            </TabsList>

            <TabsContent value="water" className="flex flex-col gap-4 mt-3">
              <Card className="bg-card border-border">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-xs font-medium text-destructive uppercase tracking-wider flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-destructive" />
                    Agua Caliente (Entrada)
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">{'Flujo masico (kg/s)'}</Label>
                    <Input
                      type="number"
                      step="1"
                      value={inputs.waterFlowRate}
                      onChange={(e) => updateInput('waterFlowRate', e.target.value)}
                      className="bg-secondary border-border text-foreground font-mono text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'T entrada (C)'}</Label>
                      <Input
                        type="number"
                        step="1"
                        value={inputs.waterTin}
                        onChange={(e) => updateInput('waterTin', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'T salida (C)'}</Label>
                      <Input
                        type="number"
                        step="1"
                        value={inputs.waterTout}
                        onChange={(e) => updateInput('waterTout', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="air" className="flex flex-col gap-4 mt-3">
              <Card className="bg-card border-border">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-xs font-medium text-warning uppercase tracking-wider flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-warning" />
                    Condiciones del Aire
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">{'Temperatura bulbo seco (C)'}</Label>
                    <Input
                      type="number"
                      step="1"
                      value={inputs.airTdb}
                      onChange={(e) => updateInput('airTdb', e.target.value)}
                      className="bg-secondary border-border text-foreground font-mono text-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">{'Humedad relativa (%)'}</Label>
                    <Input
                      type="number"
                      step="1"
                      min="0"
                      max="100"
                      value={inputs.airRH}
                      onChange={(e) => updateInput('airRH', e.target.value)}
                      className="bg-secondary border-border text-foreground font-mono text-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">{'Presion atmosferica (kPa)'}</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={inputs.airPressure}
                      onChange={(e) => updateInput('airPressure', e.target.value)}
                      className="bg-secondary border-border text-foreground font-mono text-sm"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="design" className="flex flex-col gap-4 mt-3">
              <Card className="bg-card border-border">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Tipo de Torre
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">Configuracion de flujo</Label>
                    <Select value={inputs.towerType} onValueChange={(v) => updateInput('towerType', v)}>
                      <SelectTrigger className="bg-secondary border-border text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        <SelectItem value="counter-current" className="text-foreground">Contracorriente</SelectItem>
                        <SelectItem value="cross-flow" className="text-foreground">Flujo cruzado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">Tipo de tiro</Label>
                    <Select value={inputs.draftType} onValueChange={(v) => updateInput('draftType', v)}>
                      <SelectTrigger className="bg-secondary border-border text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        <SelectItem value="mechanical-induced" className="text-foreground">Mecanico inducido</SelectItem>
                        <SelectItem value="mechanical-forced" className="text-foreground">Mecanico forzado</SelectItem>
                        <SelectItem value="natural" className="text-foreground">Natural</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">Tipo de relleno</Label>
                    <Select value={inputs.fillType} onValueChange={(v) => updateInput('fillType', v)}>
                      <SelectTrigger className="bg-secondary border-border text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        <SelectItem value="film" className="text-foreground">Pelicula (Film)</SelectItem>
                        <SelectItem value="splash" className="text-foreground">Salpicadura (Splash)</SelectItem>
                        <SelectItem value="trickle" className="text-foreground">Goteo (Trickle)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Dimensiones y Parametros
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'Altura relleno (m)'}</Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={inputs.fillHeight}
                        onChange={(e) => updateInput('fillHeight', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'Area seccion (m2)'}</Label>
                      <Input
                        type="number"
                        step="1"
                        value={inputs.towerCrossSection}
                        onChange={(e) => updateInput('towerCrossSection', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">
                      {'No. de Merkel (KaV/L)'}
                    </Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={inputs.KaV_L}
                      onChange={(e) => updateInput('KaV_L', e.target.value)}
                      className="bg-secondary border-border text-foreground font-mono text-sm"
                    />
                    <p className="text-xs text-muted-foreground">
                      Tipico: 0.5-2.5. Depende del tipo de relleno y condiciones.
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">{'Potencia del ventilador (kW)'}</Label>
                    <Input
                      type="number"
                      step="1"
                      value={inputs.fanPower}
                      onChange={(e) => updateInput('fanPower', e.target.value)}
                      className="bg-secondary border-border text-foreground font-mono text-sm"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Panel - Results */}
        <div className="flex-1 flex flex-col gap-4 overflow-y-auto">
          {/* Diagram */}
          <Card className="bg-card border-border">
            <CardContent className="p-2">
              <CoolingTowerDiagram result={result} />
            </CardContent>
          </Card>

          {result && (
            <>
              {/* Key Results */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Card className="bg-card border-border">
                  <CardContent className="p-3 flex flex-col">
                    <span className="text-xs text-muted-foreground">Carga Termica</span>
                    <span className="text-lg font-bold font-mono text-primary">
                      {(result.Q / 1000).toFixed(1)}
                    </span>
                    <span className="text-xs text-muted-foreground">kW</span>
                  </CardContent>
                </Card>
                <Card className="bg-card border-border">
                  <CardContent className="p-3 flex flex-col">
                    <span className="text-xs text-muted-foreground">Eficiencia</span>
                    <span className="text-lg font-bold font-mono text-accent">
                      {result.efficiency.toFixed(1)}%
                    </span>
                    <span className="text-xs text-muted-foreground">termica</span>
                  </CardContent>
                </Card>
                <Card className="bg-card border-border">
                  <CardContent className="p-3 flex flex-col">
                    <span className="text-xs text-muted-foreground">Aproximacion</span>
                    <span className="text-lg font-bold font-mono text-foreground">
                      {result.approach.toFixed(2)}
                    </span>
                    <span className="text-xs text-muted-foreground">K</span>
                  </CardContent>
                </Card>
                <Card className="bg-card border-border">
                  <CardContent className="p-3 flex flex-col">
                    <span className="text-xs text-muted-foreground">Agua Reposicion</span>
                    <span className="text-lg font-bold font-mono text-warning">
                      {(result.makeupWater * 3600).toFixed(1)}
                    </span>
                    <span className="text-xs text-muted-foreground">kg/h</span>
                  </CardContent>
                </Card>
              </div>

              {/* Detailed Results */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-card border-border">
                  <CardHeader className="py-3 px-4">
                    <CardTitle className="text-xs font-medium text-primary uppercase tracking-wider">
                      Desempeno Termico
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <div className="flex flex-col gap-2 text-sm">
                      <ResultRow label="Rango enfriamiento" value={`${result.coolingRange.toFixed(2)} K`} />
                      <ResultRow label="Aproximacion" value={`${result.approach.toFixed(2)} K`} />
                      <ResultRow label="T bulbo humedo" value={`${(result.wetBulbTemp - 273.15).toFixed(1)} C`} />
                      <ResultRow label="NTU" value={result.NTU.toFixed(3)} />
                      <ResultRow label="Merkel req." value={result.requiredMerkelNumber.toFixed(3)} />
                      <ResultRow label="Merkel efectivo" value={result.effectiveMerkelNumber.toFixed(3)} />
                      <ResultRow label="COP" value={result.COP.toFixed(1)} />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border">
                  <CardHeader className="py-3 px-4">
                    <CardTitle className="text-xs font-medium text-accent uppercase tracking-wider">
                      Condiciones Aire
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <div className="flex flex-col gap-2 text-sm">
                      <ResultRow label="Flujo aire" value={`${result.airFlowRate.toFixed(2)} kg/s`} />
                      <ResultRow label="Relacion L/G" value={result.airLG.toFixed(3)} />
                      <ResultRow label="T aire salida" value={`${(result.airTout - 273.15).toFixed(1)} C`} />
                      <ResultRow label="Humedad salida" value={`${(result.airHumidityOut * 1000).toFixed(2)} g/kg`} />
                      <ResultRow label="Velocidad aire" value={`${result.airVelocity.toFixed(2)} m/s`} />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border">
                  <CardHeader className="py-3 px-4">
                    <CardTitle className="text-xs font-medium text-warning uppercase tracking-wider">
                      Balance de Agua
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <div className="flex flex-col gap-2 text-sm">
                      <ResultRow label="Evaporacion" value={`${(result.evaporationRate * 3600).toFixed(2)} kg/h`} />
                      <ResultRow label="Arrastre" value={`${(result.driftLoss * 3600).toFixed(4)} kg/h`} />
                      <ResultRow label="Purga" value={`${(result.blowdownRate * 3600).toFixed(2)} kg/h`} />
                      <ResultRow label="Reposicion total" value={`${(result.makeupWater * 3600).toFixed(2)} kg/h`} />
                      <ResultRow label="Altura total" value={`${result.towerHeight.toFixed(1)} m`} />
                      <ResultRow label="Carga hidraulica" value={`${result.waterLoadingRate.toFixed(2)} kg/(s.m2)`} />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Charts */}
              <CoolingTowerCharts result={result} />
            </>
          )}

          {!result && (
            <Card className="bg-card border-border flex-1 flex items-center justify-center">
              <CardContent className="text-center py-16">
                <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
                  <Play className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground text-sm">
                  Configure los parametros y presione <strong className="text-primary">Simular</strong> para obtener resultados
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1 border-b border-border/50 last:border-0">
      <span className="text-muted-foreground text-xs">{label}</span>
      <span className="font-mono text-foreground text-xs">{value}</span>
    </div>
  )
}
