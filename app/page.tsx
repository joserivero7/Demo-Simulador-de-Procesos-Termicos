'use client'

import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { substances } from '@/lib/substances'
import { thermodynamicModels } from '@/lib/thermodynamics'

function SimLogo() {
  return (
    <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none">
      <rect x="2" y="2" width="44" height="44" rx="10" fill="#0a0e17" stroke="#00d4aa" strokeWidth="2" />
      <path
        d="M14 34V20l6-8h8l6 8v14"
        stroke="#00d4aa"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="26" r="4" fill="#0ea5e9" opacity="0.7" />
      <line x1="18" y1="30" x2="30" y2="30" stroke="#1e3a5f" strokeWidth="1.5" />
      <line x1="16" y1="26" x2="32" y2="26" stroke="#1e3a5f" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  )
}

function HeatExchangerIcon() {
  return (
    <svg viewBox="0 0 120 80" className="w-full h-auto" fill="none">
      {/* Shell body */}
      <rect x="15" y="15" width="90" height="50" rx="25" fill="#1e293b" stroke="#0ea5e9" strokeWidth="1.5" />
      {/* Tubes */}
      {[28, 38, 48, 58].map((y, i) => (
        <line key={i} x1="30" y1={y} x2="90" y2={y} stroke="#0ea5e9" strokeWidth="1" opacity="0.5" />
      ))}
      {/* Baffles */}
      <line x1="50" y1="18" x2="50" y2="55" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 2" />
      <line x1="70" y1="25" x2="70" y2="62" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 2" />
      {/* Hot flow */}
      <line x1="40" y1="5" x2="40" y2="15" stroke="#ef4444" strokeWidth="2" />
      <polygon points="38,10 40,5 42,10" fill="#ef4444" />
      <line x1="80" y1="65" x2="80" y2="75" stroke="#ef4444" strokeWidth="2" />
      <polygon points="78,70 80,75 82,70" fill="#ef4444" />
      {/* Cold flow */}
      <line x1="105" y1="40" x2="115" y2="40" stroke="#0ea5e9" strokeWidth="2" />
      <polygon points="110,38 105,40 110,42" fill="#0ea5e9" />
      <line x1="5" y1="40" x2="15" y2="40" stroke="#0ea5e9" strokeWidth="2" />
      <polygon points="10,38 5,40 10,42" fill="#0ea5e9" />
    </svg>
  )
}

function CoolingTowerIcon() {
  return (
    <svg viewBox="0 0 120 100" className="w-full h-auto" fill="none">
      {/* Tower body */}
      <path d="M30 15L25 80H95L90 15Z" fill="#1e293b" stroke="#00d4aa" strokeWidth="1.5" />
      {/* Fill section */}
      <rect x="32" y="40" width="56" height="25" fill="#1e3a5f" opacity="0.5" rx="2" />
      {Array.from({ length: 5 }).map((_, i) => (
        <line key={`h-${i}`} x1="35" y1={43 + i * 5} x2="85" y2={43 + i * 5} stroke="#00d4aa" strokeWidth="0.5" opacity="0.4" />
      ))}
      {/* Basin */}
      <rect x="20" y="80" width="80" height="10" rx="3" fill="#1e3a5f" stroke="#1e3a5f" strokeWidth="1" />
      <rect x="23" y="83" width="74" height="5" rx="1" fill="#0ea5e9" opacity="0.3" />
      {/* Fan */}
      <ellipse cx="60" cy="12" rx="16" ry="4" stroke="#94a3b8" strokeWidth="1" />
      <line x1="60" y1="5" x2="60" y2="12" stroke="#94a3b8" strokeWidth="1" />
      <circle cx="60" cy="4" r="2" fill="#94a3b8" />
      {/* Water in */}
      <line x1="10" y1="35" x2="32" y2="35" stroke="#ef4444" strokeWidth="1.5" />
      <polygon points="25,33.5 32,35 25,36.5" fill="#ef4444" />
      {/* Water out */}
      <line x1="88" y1="85" x2="110" y2="85" stroke="#0ea5e9" strokeWidth="1.5" />
      <polygon points="105,83.5 110,85 105,86.5" fill="#0ea5e9" />
      {/* Air in */}
      <line x1="10" y1="70" x2="27" y2="70" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 2" />
      <polygon points="22,68.5 27,70 22,71.5" fill="#f59e0b" />
    </svg>
  )
}

function GridBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 212, 170, 0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 212, 170, 0.5) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />
      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/5 rounded-full blur-3xl" />
    </div>
  )
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background relative">
      <GridBackground />

      {/* Header */}
      <header className="relative border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-8 py-4">
          <div className="flex items-center gap-4">
            <SimLogo />
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                SimProcesosTermicos
              </h1>
              <p className="text-xs text-muted-foreground tracking-wide">
                Jose Rivero - feb 2026
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="border-primary/30 text-primary text-xs">
              v1.0 Demo
            </Badge>
            <Badge variant="outline" className="border-border text-muted-foreground text-xs">
              {substances.length} Sustancias
            </Badge>
            <Badge variant="outline" className="border-border text-muted-foreground text-xs">
              {thermodynamicModels.length} Paquetes Termodinamicos
            </Badge>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative flex flex-col items-center px-8 py-12">
        {/* Hero section */}
        <div className="text-center max-w-2xl mb-16">
          <h2 className="text-3xl font-bold text-foreground mb-3 text-balance">
            Simulacion de Equipos de Proceso
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-lg mx-auto">
            Seleccione un modulo de simulacion para comenzar. Cada modulo incluye calculos
            rigurosos, dimensionamiento de equipos, graficos de desempeno y generacion de
            reportes en PDF.
          </p>
        </div>

        {/* Module Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full mb-16">
          {/* Heat Exchanger Card */}
          <Link href="/heat-exchanger" className="group">
            <Card className="bg-card border-border hover:border-accent/50 transition-all duration-300 overflow-hidden h-full group-hover:shadow-lg group-hover:shadow-accent/5">
              <CardContent className="p-0">
                <div className="p-6 pb-3">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                      <svg viewBox="0 0 24 24" className="h-5 w-5 text-accent" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="8" width="18" height="8" rx="2" />
                        <line x1="1" y1="12" x2="3" y2="12" />
                        <line x1="21" y1="12" x2="23" y2="12" />
                        <line x1="8" y1="5" x2="8" y2="8" />
                        <line x1="16" y1="16" x2="16" y2="19" />
                      </svg>
                    </div>
                    <Badge className="bg-accent/10 text-accent border-0 text-xs">
                      Kern / Bell-Delaware
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-accent transition-colors">
                    Intercambiador de Calor
                  </h3>
                  <p className="text-xs text-muted-foreground mb-1">
                    Shell & Tube Heat Exchanger
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed mt-3">
                    Diseno y simulacion de intercambiadores de tubo y coraza con calculos
                    rigurosos de transferencia de calor, caida de presion y dimensionamiento
                    mecanico.
                  </p>
                </div>
                <div className="px-6 py-4 bg-secondary/30 border-t border-border/50">
                  <HeatExchangerIcon />
                </div>
                <div className="px-6 py-3 border-t border-border/50">
                  <div className="flex flex-wrap gap-1.5">
                    {['LMTD', 'Dittus-Boelter', 'Kern', 'Fouling', 'Sieder-Tate'].map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[10px] border-border text-muted-foreground px-1.5 py-0">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Cooling Tower Card */}
          <Link href="/cooling-tower" className="group">
            <Card className="bg-card border-border hover:border-primary/50 transition-all duration-300 overflow-hidden h-full group-hover:shadow-lg group-hover:shadow-primary/5">
              <CardContent className="p-0">
                <div className="p-6 pb-3">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <svg viewBox="0 0 24 24" className="h-5 w-5 text-primary" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M8 2v4M16 2v4M4 6h16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2z" />
                        <path d="M8 10v6M12 10v6M16 10v6" />
                        <path d="M2 20l4 2M22 20l-4 2" />
                      </svg>
                    </div>
                    <Badge className="bg-primary/10 text-primary border-0 text-xs">
                      Merkel / Poppe
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                    Torre de Enfriamiento
                  </h3>
                  <p className="text-xs text-muted-foreground mb-1">
                    Cooling Tower
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed mt-3">
                    Analisis y diseno de torres de enfriamiento con el metodo de Merkel,
                    balance de agua, eficiencia termica y perfiles de temperatura
                    a traves del relleno.
                  </p>
                </div>
                <div className="px-6 py-4 bg-secondary/30 border-t border-border/50">
                  <CoolingTowerIcon />
                </div>
                <div className="px-6 py-3 border-t border-border/50">
                  <div className="flex flex-wrap gap-1.5">
                    {['Merkel', 'Bulbo Humedo', 'NTU', 'L/G Ratio', 'Evaporacion'].map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[10px] border-border text-muted-foreground px-1.5 py-0">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Features section */}
        <div className="max-w-4xl w-full">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-6 text-center">
            Capacidades del Simulador
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                title: 'Base de Datos',
                desc: `${substances.length} sustancias con propiedades termodinamicas completas`,
                color: 'text-primary',
              },
              {
                title: 'Paquetes Termodinamicos',
                desc: 'Peng-Robinson, SRK, Wilson, NRTL, Gas Ideal',
                color: 'text-accent',
              },
              {
                title: 'Reportes PDF',
                desc: 'Generacion automatica con datos de consultoria personalizables',
                color: 'text-primary',
              },
              {
                title: 'Graficos',
                desc: 'Perfiles de temperatura, resistencias termicas, balances',
                color: 'text-accent',
              },
            ].map((feat) => (
              <Card key={feat.title} className="bg-card border-border">
                <CardContent className="p-4">
                  <h4 className={`text-sm font-semibold ${feat.color} mb-1`}>
                    {feat.title}
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {feat.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Substance list preview */}
        <div className="max-w-4xl w-full mt-12">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 text-center">
            Base de Datos de Sustancias
          </h3>
          <Card className="bg-card border-border overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border bg-secondary/50">
                      <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Sustancia</th>
                      <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Formula</th>
                      <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">PM (g/mol)</th>
                      <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">Tc (K)</th>
                      <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">Pc (kPa)</th>
                      <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">Tb (K)</th>
                      <th className="px-4 py-2.5 text-center font-medium text-muted-foreground">Categoria</th>
                    </tr>
                  </thead>
                  <tbody>
                    {substances.map((s) => (
                      <tr key={s.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                        <td className="px-4 py-2 text-foreground font-medium">{s.name}</td>
                        <td className="px-4 py-2 text-muted-foreground font-mono">{s.formula}</td>
                        <td className="px-4 py-2 text-right text-muted-foreground font-mono">
                          {(s.molarMass * 1000).toFixed(2)}
                        </td>
                        <td className="px-4 py-2 text-right text-muted-foreground font-mono">{s.Tc.toFixed(1)}</td>
                        <td className="px-4 py-2 text-right text-muted-foreground font-mono">
                          {(s.Pc / 1000).toFixed(0)}
                        </td>
                        <td className="px-4 py-2 text-right text-muted-foreground font-mono">{s.Tb.toFixed(1)}</td>
                        <td className="px-4 py-2 text-center">
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-1.5 py-0 ${
                              s.category === 'water'
                                ? 'border-accent/50 text-accent'
                                : s.category === 'hydrocarbon'
                                  ? 'border-primary/50 text-primary'
                                  : s.category === 'organic'
                                    ? 'border-chart-3/50 text-chart-3'
                                    : s.category === 'refrigerant'
                                      ? 'border-chart-5/50 text-chart-5'
                                      : 'border-border text-muted-foreground'
                            }`}
                          >
                            {s.category}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative border-t border-border bg-card/80 backdrop-blur-sm mt-12">
        <div className="flex items-center justify-between px-8 py-4">
          <div className="flex items-center gap-2">
            <SimLogo />
            <span className="text-xs text-muted-foreground">
              SimProcesosTermicos Jose Rivero feb 2026 - Version Demo
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Simulador de procesos quimicos con calculos rigurosos
          </p>
        </div>
      </footer>
    </div>
  )
}
