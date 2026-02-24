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

import { substances } from '@/lib/substances'
import { thermodynamicModels, type ThermodynamicModel } from '@/lib/thermodynamics'
import {
  calculateHeatExchanger,
  type HeatExchangerInput,
  type HeatExchangerResult,
} from '@/lib/heat-exchanger-calc'
import { generateHeatExchangerReport, type ReportConfig } from '@/lib/pdf-report'
import { HeatExchangerDiagram } from '@/components/heat-exchanger-diagram'
import { ReportConfigDialog } from '@/components/report-config-dialog'
import { HeatExchangerCharts } from '@/components/heat-exchanger-charts'

const defaultInput = {
  hotFluid: 'water',
  hotFlowRate: '5.0',
  hotTin: '90',
  hotTout: '60',
  hotPressure: '200',
  coldFluid: 'water',
  coldFlowRate: '8.0',
  coldTin: '25',
  coldPressure: '300',
  tubeOD: '19.05',
  tubeID: '15.75',
  tubeLength: '4.88',
  tubePitch: '25.4',
  pitchLayout: '30' as const,
  nPasses: '2',
  shellID: '0.489',
  baffleSpacing: '0.3',
  baffleCut: '25',
  foulingHot: '0.000176',
  foulingCold: '0.000176',
  tubeMaterial: 'Carbon Steel',
  tubeWallConductivity: '50',
  thermoModel: 'peng-robinson' as ThermodynamicModel,
}

export default function HeatExchangerPage() {
  const [inputs, setInputs] = useState(defaultInput)
  const [result, setResult] = useState<HeatExchangerResult | null>(null)
  const [isCalculating, setIsCalculating] = useState(false)

  const updateInput = (key: string, value: string) => {
    setInputs((prev) => ({ ...prev, [key]: value }))
  }

  const handleCalculate = () => {
    setIsCalculating(true)

    try {
      const hotFluid = substances.find((s) => s.id === inputs.hotFluid)
      const coldFluid = substances.find((s) => s.id === inputs.coldFluid)

      if (!hotFluid || !coldFluid) {
        toast.error('Seleccione fluidos validos')
        setIsCalculating(false)
        return
      }

      const input: HeatExchangerInput = {
        hotFluid,
        hotFlowRate: parseFloat(inputs.hotFlowRate),
        hotTin: parseFloat(inputs.hotTin) + 273.15,
        hotTout: parseFloat(inputs.hotTout) + 273.15,
        hotPressure: parseFloat(inputs.hotPressure) * 1000,
        coldFluid,
        coldFlowRate: parseFloat(inputs.coldFlowRate),
        coldTin: parseFloat(inputs.coldTin) + 273.15,
        coldTout: 0,
        coldPressure: parseFloat(inputs.coldPressure) * 1000,
        tubeOD: parseFloat(inputs.tubeOD) / 1000,
        tubeID: parseFloat(inputs.tubeID) / 1000,
        tubeLength: parseFloat(inputs.tubeLength),
        tubePitch: parseFloat(inputs.tubePitch) / 1000,
        pitchLayout: inputs.pitchLayout,
        nPasses: parseInt(inputs.nPasses),
        shellID: parseFloat(inputs.shellID),
        baffleSpacing: parseFloat(inputs.baffleSpacing),
        baffleCut: parseFloat(inputs.baffleCut),
        foulingHot: parseFloat(inputs.foulingHot),
        foulingCold: parseFloat(inputs.foulingCold),
        tubeMaterial: inputs.tubeMaterial,
        tubeWallConductivity: parseFloat(inputs.tubeWallConductivity),
      }

      const calcResult = calculateHeatExchanger(input)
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
    const hotFluid = substances.find((s) => s.id === inputs.hotFluid)
    const coldFluid = substances.find((s) => s.id === inputs.coldFluid)

    generateHeatExchangerReport(result, config, {
      hotFluidName: hotFluid?.name || '',
      coldFluidName: coldFluid?.name || '',
      hotFlowRate: inputs.hotFlowRate,
      coldFlowRate: inputs.coldFlowRate,
      hotPressure: inputs.hotPressure,
      coldPressure: inputs.coldPressure,
      nPasses: inputs.nPasses,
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
            <div className="h-8 w-8 rounded-md bg-accent/20 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-accent" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="8" width="18" height="8" rx="2" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="8" y1="5" x2="8" y2="8" />
                <line x1="16" y1="16" x2="16" y2="19" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-semibold text-foreground">
                Intercambiador de Calor Tubo y Coraza
              </h1>
              <p className="text-xs text-muted-foreground">
                Shell & Tube Heat Exchanger
              </p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Badge variant="outline" className="text-xs border-primary/30 text-primary">
              {thermodynamicModels.find((m) => m.id === inputs.thermoModel)?.name}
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
          <Tabs defaultValue="fluids" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-secondary">
              <TabsTrigger value="fluids" className="text-xs">Fluidos</TabsTrigger>
              <TabsTrigger value="geometry" className="text-xs">Geometria</TabsTrigger>
              <TabsTrigger value="advanced" className="text-xs">Avanzado</TabsTrigger>
            </TabsList>

            <TabsContent value="fluids" className="flex flex-col gap-4 mt-3">
              {/* Thermodynamic Model */}
              <Card className="bg-card border-border">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Paquete Termodinamico
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <Select
                    value={inputs.thermoModel}
                    onValueChange={(v) => updateInput('thermoModel', v)}
                  >
                    <SelectTrigger className="bg-secondary border-border text-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {thermodynamicModels.map((m) => (
                        <SelectItem key={m.id} value={m.id} className="text-foreground">
                          {m.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {thermodynamicModels.find((m) => m.id === inputs.thermoModel)?.description}
                  </p>
                </CardContent>
              </Card>

              {/* Hot Fluid */}
              <Card className="bg-card border-border">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-xs font-medium text-destructive uppercase tracking-wider flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-destructive" />
                    Fluido Caliente (Coraza)
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">Sustancia</Label>
                    <Select value={inputs.hotFluid} onValueChange={(v) => updateInput('hotFluid', v)}>
                      <SelectTrigger className="bg-secondary border-border text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        {substances.map((s) => (
                          <SelectItem key={s.id} value={s.id} className="text-foreground">
                            {s.name} ({s.formula})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'Flujo masico (kg/s)'}</Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={inputs.hotFlowRate}
                        onChange={(e) => updateInput('hotFlowRate', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'Presion (kPa)'}</Label>
                      <Input
                        type="number"
                        step="10"
                        value={inputs.hotPressure}
                        onChange={(e) => updateInput('hotPressure', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'T entrada (C)'}</Label>
                      <Input
                        type="number"
                        step="1"
                        value={inputs.hotTin}
                        onChange={(e) => updateInput('hotTin', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'T salida (C)'}</Label>
                      <Input
                        type="number"
                        step="1"
                        value={inputs.hotTout}
                        onChange={(e) => updateInput('hotTout', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Cold Fluid */}
              <Card className="bg-card border-border">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-xs font-medium text-accent uppercase tracking-wider flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-accent" />
                    Fluido Frio (Tubos)
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">Sustancia</Label>
                    <Select value={inputs.coldFluid} onValueChange={(v) => updateInput('coldFluid', v)}>
                      <SelectTrigger className="bg-secondary border-border text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        {substances.map((s) => (
                          <SelectItem key={s.id} value={s.id} className="text-foreground">
                            {s.name} ({s.formula})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'Flujo masico (kg/s)'}</Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={inputs.coldFlowRate}
                        onChange={(e) => updateInput('coldFlowRate', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'Presion (kPa)'}</Label>
                      <Input
                        type="number"
                        step="10"
                        value={inputs.coldPressure}
                        onChange={(e) => updateInput('coldPressure', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">{'T entrada (C)'}</Label>
                    <Input
                      type="number"
                      step="1"
                      value={inputs.coldTin}
                      onChange={(e) => updateInput('coldTin', e.target.value)}
                      className="bg-secondary border-border text-foreground font-mono text-sm"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="geometry" className="flex flex-col gap-4 mt-3">
              <Card className="bg-card border-border">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Tubos
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'OD (mm)'}</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={inputs.tubeOD}
                        onChange={(e) => updateInput('tubeOD', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'ID (mm)'}</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={inputs.tubeID}
                        onChange={(e) => updateInput('tubeID', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'Longitud (m)'}</Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={inputs.tubeLength}
                        onChange={(e) => updateInput('tubeLength', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'Pitch (mm)'}</Label>
                      <Input
                        type="number"
                        step="0.1"
                        value={inputs.tubePitch}
                        onChange={(e) => updateInput('tubePitch', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">Layout</Label>
                      <Select value={inputs.pitchLayout} onValueChange={(v) => updateInput('pitchLayout', v)}>
                        <SelectTrigger className="bg-secondary border-border text-foreground">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          <SelectItem value="30" className="text-foreground">Triangular 30</SelectItem>
                          <SelectItem value="45" className="text-foreground">Rotated 45</SelectItem>
                          <SelectItem value="60" className="text-foreground">Triangular 60</SelectItem>
                          <SelectItem value="90" className="text-foreground">Square 90</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">No. Pasos</Label>
                      <Select value={inputs.nPasses} onValueChange={(v) => updateInput('nPasses', v)}>
                        <SelectTrigger className="bg-secondary border-border text-foreground">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          {[1, 2, 4, 6].map((n) => (
                            <SelectItem key={n} value={n.toString()} className="text-foreground">
                              {n}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Coraza y Deflectores
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'DI Coraza (m)'}</Label>
                      <Input
                        type="number"
                        step="0.001"
                        value={inputs.shellID}
                        onChange={(e) => updateInput('shellID', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">{'Esp. deflectores (m)'}</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={inputs.baffleSpacing}
                        onChange={(e) => updateInput('baffleSpacing', e.target.value)}
                        className="bg-secondary border-border text-foreground font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">{'Corte de deflector (%)'}</Label>
                    <Input
                      type="number"
                      step="1"
                      value={inputs.baffleCut}
                      onChange={(e) => updateInput('baffleCut', e.target.value)}
                      className="bg-secondary border-border text-foreground font-mono text-sm"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="advanced" className="flex flex-col gap-4 mt-3">
              <Card className="bg-card border-border">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Factores de Ensuciamiento
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">
                      {'Fouling lado caliente (m2.K/W)'}
                    </Label>
                    <Input
                      type="number"
                      step="0.000001"
                      value={inputs.foulingHot}
                      onChange={(e) => updateInput('foulingHot', e.target.value)}
                      className="bg-secondary border-border text-foreground font-mono text-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">
                      {'Fouling lado frio (m2.K/W)'}
                    </Label>
                    <Input
                      type="number"
                      step="0.000001"
                      value={inputs.foulingCold}
                      onChange={(e) => updateInput('foulingCold', e.target.value)}
                      className="bg-secondary border-border text-foreground font-mono text-sm"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader className="py-3 px-4">
                  <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Material de Tubos
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">Material</Label>
                    <Select
                      value={inputs.tubeMaterial}
                      onValueChange={(v) => {
                        updateInput('tubeMaterial', v)
                        const conductivities: Record<string, string> = {
                          'Carbon Steel': '50',
                          'Stainless Steel 304': '16',
                          'Stainless Steel 316': '14',
                          Copper: '385',
                          'Admiralty Brass': '111',
                          Titanium: '22',
                        }
                        updateInput('tubeWallConductivity', conductivities[v] || '50')
                      }}
                    >
                      <SelectTrigger className="bg-secondary border-border text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card border-border">
                        {[
                          'Carbon Steel',
                          'Stainless Steel 304',
                          'Stainless Steel 316',
                          'Copper',
                          'Admiralty Brass',
                          'Titanium',
                        ].map((mat) => (
                          <SelectItem key={mat} value={mat} className="text-foreground">
                            {mat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs text-muted-foreground">
                      {'Conductividad termica (W/(m.K))'}
                    </Label>
                    <Input
                      type="number"
                      step="1"
                      value={inputs.tubeWallConductivity}
                      onChange={(e) => updateInput('tubeWallConductivity', e.target.value)}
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
              <HeatExchangerDiagram result={result} />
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
                    <span className="text-xs text-muted-foreground">Area Requerida</span>
                    <span className="text-lg font-bold font-mono text-accent">
                      {result.Ao.toFixed(2)}
                    </span>
                    <span className="text-xs text-muted-foreground">m2</span>
                  </CardContent>
                </Card>
                <Card className="bg-card border-border">
                  <CardContent className="p-3 flex flex-col">
                    <span className="text-xs text-muted-foreground">Uo</span>
                    <span className="text-lg font-bold font-mono text-foreground">
                      {result.Uo.toFixed(1)}
                    </span>
                    <span className="text-xs text-muted-foreground">{'W/(m2.K)'}</span>
                  </CardContent>
                </Card>
                <Card className="bg-card border-border">
                  <CardContent className="p-3 flex flex-col">
                    <span className="text-xs text-muted-foreground">Sobrediseno</span>
                    <span
                      className={`text-lg font-bold font-mono ${result.overDesignFactor > 0 ? 'text-primary' : 'text-destructive'}`}
                    >
                      {result.overDesignFactor > 0 ? '+' : ''}
                      {result.overDesignFactor.toFixed(1)}%
                    </span>
                    <span className="text-xs text-muted-foreground">factor</span>
                  </CardContent>
                </Card>
              </div>

              {/* Detailed Results */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-card border-border">
                  <CardHeader className="py-3 px-4">
                    <CardTitle className="text-xs font-medium text-primary uppercase tracking-wider">
                      Transferencia de Calor
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <div className="flex flex-col gap-2 text-sm">
                      <ResultRow label="LMTD" value={`${result.LMTD.toFixed(2)} K`} />
                      <ResultRow label="Factor F" value={result.F.toFixed(4)} />
                      <ResultRow label="hi (tubos)" value={`${result.hi.toFixed(1)} W/(m2.K)`} />
                      <ResultRow label="ho (coraza)" value={`${result.ho.toFixed(1)} W/(m2.K)`} />
                      <ResultRow label="Uc (limpio)" value={`${result.Uc.toFixed(1)} W/(m2.K)`} />
                      <ResultRow label="Efectividad" value={`${(result.effectiveness * 100).toFixed(1)}%`} />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border">
                  <CardHeader className="py-3 px-4">
                    <CardTitle className="text-xs font-medium text-accent uppercase tracking-wider">
                      Dimensionamiento e Hidraulica
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <div className="flex flex-col gap-2 text-sm">
                      <ResultRow label="No. Tubos" value={result.nTubes.toString()} />
                      <ResultRow label="No. Deflectores" value={result.nBaffles.toString()} />
                      <ResultRow label="Area efectiva" value={`${result.effectiveArea.toFixed(2)} m2`} />
                      <ResultRow label="Re (tubos)" value={result.Re_tube.toFixed(0)} />
                      <ResultRow label="Re (coraza)" value={result.Re_shell.toFixed(0)} />
                      <ResultRow label="Vel. tubos" value={`${result.velocityTube.toFixed(2)} m/s`} />
                      <ResultRow label="Vel. coraza" value={`${result.velocityShell.toFixed(2)} m/s`} />
                      <ResultRow label="dP tubos" value={`${(result.deltaPTube / 1000).toFixed(2)} kPa`} />
                      <ResultRow label="dP coraza" value={`${(result.deltaPShell / 1000).toFixed(2)} kPa`} />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Charts */}
              <HeatExchangerCharts result={result} />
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
