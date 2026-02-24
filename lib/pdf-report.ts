// PDF Report Generator for SimProcesosTermicos Jose Rivero feb 2026
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { HeatExchangerResult } from './heat-exchanger-calc'
import type { CoolingTowerResult } from './cooling-tower-calc'

export interface ReportConfig {
  companyName: string
  operatorName: string
  projectName: string
  date: string
  logo?: string
  notes?: string
}

function addHeader(doc: jsPDF, config: ReportConfig, title: string) {
  // Background header bar
  doc.setFillColor(10, 14, 23) // --background
  doc.rect(0, 0, 210, 40, 'F')

  doc.setFillColor(0, 212, 170) // --primary
  doc.rect(0, 38, 210, 2, 'F')

  // Title
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(0, 212, 170)
  doc.text('SimProcesosTermicos', 14, 16)

  doc.setFontSize(12)
  doc.setTextColor(226, 232, 240) // --foreground
  doc.text(title, 14, 28)

  // Company info on right
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(148, 163, 184) // --muted-foreground
  doc.text(config.companyName, 196, 12, { align: 'right' })
  doc.text(`Operador: ${config.operatorName}`, 196, 18, { align: 'right' })
  doc.text(`Proyecto: ${config.projectName}`, 196, 24, { align: 'right' })
  doc.text(`Fecha: ${config.date}`, 196, 30, { align: 'right' })

  return 48
}

function addSectionTitle(doc: jsPDF, y: number, title: string): number {
  doc.setFillColor(30, 41, 59) // --secondary
  doc.rect(14, y - 4, 182, 8, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(0, 212, 170)
  doc.text(title, 16, y + 2)
  return y + 12
}

function addFooter(doc: jsPDF, pageNumber: number) {
  const pageHeight = doc.internal.pageSize.height
  doc.setFillColor(10, 14, 23)
  doc.rect(0, pageHeight - 15, 210, 15, 'F')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(148, 163, 184)
  doc.text(
    'Generado por SimProcesosTermicos Jose Rivero feb 2026',
    105,
    pageHeight - 6,
    { align: 'center' }
  )
  doc.text(`Pagina ${pageNumber}`, 196, pageHeight - 6, { align: 'right' })
}

export function generateHeatExchangerReport(
  result: HeatExchangerResult,
  config: ReportConfig,
  inputs: Record<string, string>
): void {
  const doc = new jsPDF()

  // Page 1
  let y = addHeader(doc, config, 'Reporte - Intercambiador de Calor de Tubo y Coraza')

  // Input conditions
  y = addSectionTitle(doc, y, 'Condiciones de Entrada')
  autoTable(doc, {
    startY: y,
    head: [['Parametro', 'Fluido Caliente', 'Fluido Frio']],
    body: [
      ['Sustancia', inputs.hotFluidName || '-', inputs.coldFluidName || '-'],
      ['Flujo masico (kg/s)', inputs.hotFlowRate || '-', inputs.coldFlowRate || '-'],
      ['T entrada (C)', (result.hotTin - 273.15).toFixed(1), (result.coldTin - 273.15).toFixed(1)],
      ['T salida (C)', (result.hotTout - 273.15).toFixed(1), (result.coldTout - 273.15).toFixed(1)],
      ['Presion (kPa)', inputs.hotPressure || '-', inputs.coldPressure || '-'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [0, 212, 170], textColor: [10, 14, 23], fontStyle: 'bold' },
    bodyStyles: { textColor: [50, 50, 50] },
    alternateRowStyles: { fillColor: [240, 248, 255] },
    margin: { left: 14, right: 14 },
  })

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8

  // Thermal Results
  y = addSectionTitle(doc, y, 'Resultados Termicos')
  autoTable(doc, {
    startY: y,
    head: [['Parametro', 'Valor', 'Unidad']],
    body: [
      ['Carga termica (Q)', result.Q.toFixed(0), 'W'],
      ['LMTD', result.LMTD.toFixed(2), 'K'],
      ['Factor de correccion (F)', result.F.toFixed(4), '-'],
      ['Coef. global (Uo)', result.Uo.toFixed(1), 'W/(m2.K)'],
      ['Coef. global limpio (Uc)', result.Uc.toFixed(1), 'W/(m2.K)'],
      ['HTC lado tubos (hi)', result.hi.toFixed(1), 'W/(m2.K)'],
      ['HTC lado coraza (ho)', result.ho.toFixed(1), 'W/(m2.K)'],
      ['Area requerida', result.Ao.toFixed(2), 'm2'],
      ['Area efectiva', result.effectiveArea.toFixed(2), 'm2'],
      ['Factor de sobrediseno', result.overDesignFactor.toFixed(1), '%'],
      ['Efectividad', (result.effectiveness * 100).toFixed(1), '%'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [0, 212, 170], textColor: [10, 14, 23], fontStyle: 'bold' },
    bodyStyles: { textColor: [50, 50, 50] },
    alternateRowStyles: { fillColor: [240, 248, 255] },
    margin: { left: 14, right: 14 },
  })

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8

  // Dimensioning
  y = addSectionTitle(doc, y, 'Dimensionamiento del Equipo')
  autoTable(doc, {
    startY: y,
    head: [['Parametro', 'Valor', 'Unidad']],
    body: [
      ['Numero de tubos', result.nTubes.toString(), '-'],
      ['Longitud de tubos', result.tubeLength.toFixed(2), 'm'],
      ['Diametro interno coraza', (result.shellID * 1000).toFixed(0), 'mm'],
      ['Numero de deflectores', result.nBaffles.toString(), '-'],
      ['Pasos por tubos', inputs.nPasses || '-', '-'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [14, 165, 233], textColor: [10, 14, 23], fontStyle: 'bold' },
    bodyStyles: { textColor: [50, 50, 50] },
    alternateRowStyles: { fillColor: [240, 248, 255] },
    margin: { left: 14, right: 14 },
  })

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8

  // Hydraulics
  if (y > 230) {
    addFooter(doc, 1)
    doc.addPage()
    y = addHeader(doc, config, 'Reporte - Intercambiador de Calor (Cont.)')
  }

  y = addSectionTitle(doc, y, 'Hidraulica')
  autoTable(doc, {
    startY: y,
    head: [['Parametro', 'Lado Tubos', 'Lado Coraza']],
    body: [
      ['Reynolds', result.Re_tube.toFixed(0), result.Re_shell.toFixed(0)],
      ['Velocidad (m/s)', result.velocityTube.toFixed(2), result.velocityShell.toFixed(2)],
      ['Caida de presion (kPa)', (result.deltaPTube / 1000).toFixed(2), (result.deltaPShell / 1000).toFixed(2)],
    ],
    theme: 'grid',
    headStyles: { fillColor: [14, 165, 233], textColor: [10, 14, 23], fontStyle: 'bold' },
    bodyStyles: { textColor: [50, 50, 50] },
    alternateRowStyles: { fillColor: [240, 248, 255] },
    margin: { left: 14, right: 14 },
  })

  // Notes
  if (config.notes) {
    y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8
    y = addSectionTitle(doc, y, 'Notas')
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(50, 50, 50)
    const lines = doc.splitTextToSize(config.notes, 180)
    doc.text(lines, 16, y + 2)
  }

  addFooter(doc, 1)
  doc.save(`Reporte_HX_${config.projectName.replace(/\s/g, '_')}_${config.date}.pdf`)
}

export function generateCoolingTowerReport(
  result: CoolingTowerResult,
  config: ReportConfig,
  inputs: Record<string, string>
): void {
  const doc = new jsPDF()

  // Page 1
  let y = addHeader(doc, config, 'Reporte - Torre de Enfriamiento')

  // Input conditions
  y = addSectionTitle(doc, y, 'Condiciones de Entrada')
  autoTable(doc, {
    startY: y,
    head: [['Parametro', 'Valor', 'Unidad']],
    body: [
      ['Flujo de agua', inputs.waterFlowRate || '-', 'kg/s'],
      ['T agua entrada', (result.coolingRange + (result.wetBulbTemp - 273.15 + result.approach)).toFixed(1), 'C'],
      ['T agua salida (objetivo)', inputs.waterTout || '-', 'C'],
      ['T bulbo seco aire', inputs.airTdb || '-', 'C'],
      ['Humedad relativa', inputs.airRH || '-', '%'],
      ['Presion atmosferica', inputs.airPressure || '-', 'kPa'],
      ['Tipo de torre', inputs.towerType || '-', '-'],
      ['Tipo de relleno', inputs.fillType || '-', '-'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [0, 212, 170], textColor: [10, 14, 23], fontStyle: 'bold' },
    bodyStyles: { textColor: [50, 50, 50] },
    alternateRowStyles: { fillColor: [240, 248, 255] },
    margin: { left: 14, right: 14 },
  })

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8

  // Performance Results
  y = addSectionTitle(doc, y, 'Resultados de Desempeno')
  autoTable(doc, {
    startY: y,
    head: [['Parametro', 'Valor', 'Unidad']],
    body: [
      ['Carga termica (Q)', (result.Q / 1000).toFixed(1), 'kW'],
      ['Rango de enfriamiento', result.coolingRange.toFixed(2), 'K'],
      ['Aproximacion', result.approach.toFixed(2), 'K'],
      ['T bulbo humedo', (result.wetBulbTemp - 273.15).toFixed(1), 'C'],
      ['Eficiencia termica', result.efficiency.toFixed(1), '%'],
      ['No. de Merkel requerido', result.requiredMerkelNumber.toFixed(3), '-'],
      ['No. de Merkel efectivo', result.effectiveMerkelNumber.toFixed(3), '-'],
      ['NTU', result.NTU.toFixed(3), '-'],
      ['COP', result.COP.toFixed(1), '-'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [0, 212, 170], textColor: [10, 14, 23], fontStyle: 'bold' },
    bodyStyles: { textColor: [50, 50, 50] },
    alternateRowStyles: { fillColor: [240, 248, 255] },
    margin: { left: 14, right: 14 },
  })

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8

  // Air Results
  y = addSectionTitle(doc, y, 'Condiciones del Aire')
  autoTable(doc, {
    startY: y,
    head: [['Parametro', 'Valor', 'Unidad']],
    body: [
      ['Flujo de aire', result.airFlowRate.toFixed(2), 'kg/s'],
      ['Relacion L/G', result.airLG.toFixed(3), '-'],
      ['T aire salida', (result.airTout - 273.15).toFixed(1), 'C'],
      ['Humedad salida', (result.airHumidityOut * 1000).toFixed(2), 'g/kg'],
      ['Velocidad aire', result.airVelocity.toFixed(2), 'm/s'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [14, 165, 233], textColor: [10, 14, 23], fontStyle: 'bold' },
    bodyStyles: { textColor: [50, 50, 50] },
    alternateRowStyles: { fillColor: [240, 248, 255] },
    margin: { left: 14, right: 14 },
  })

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8

  if (y > 210) {
    addFooter(doc, 1)
    doc.addPage()
    y = addHeader(doc, config, 'Reporte - Torre de Enfriamiento (Cont.)')
  }

  // Water Balance
  y = addSectionTitle(doc, y, 'Balance de Agua')
  autoTable(doc, {
    startY: y,
    head: [['Parametro', 'Valor', 'Unidad']],
    body: [
      ['Tasa de evaporacion', result.evaporationRate.toFixed(4), 'kg/s'],
      ['Perdida por arrastre', result.driftLoss.toFixed(6), 'kg/s'],
      ['Purga', result.blowdownRate.toFixed(4), 'kg/s'],
      ['Agua de reposicion', result.makeupWater.toFixed(4), 'kg/s'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [245, 158, 11], textColor: [10, 14, 23], fontStyle: 'bold' },
    bodyStyles: { textColor: [50, 50, 50] },
    alternateRowStyles: { fillColor: [240, 248, 255] },
    margin: { left: 14, right: 14 },
  })

  y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8

  // Dimensions
  y = addSectionTitle(doc, y, 'Dimensionamiento')
  autoTable(doc, {
    startY: y,
    head: [['Parametro', 'Valor', 'Unidad']],
    body: [
      ['Altura de relleno', result.fillHeight.toFixed(1), 'm'],
      ['Area de seccion transversal', result.towerCrossSection.toFixed(1), 'm2'],
      ['Altura total torre', result.towerHeight.toFixed(1), 'm'],
      ['Carga hidraulica', result.waterLoadingRate.toFixed(2), 'kg/(s.m2)'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [245, 158, 11], textColor: [10, 14, 23], fontStyle: 'bold' },
    bodyStyles: { textColor: [50, 50, 50] },
    alternateRowStyles: { fillColor: [240, 248, 255] },
    margin: { left: 14, right: 14 },
  })

  // Notes
  if (config.notes) {
    y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8
    y = addSectionTitle(doc, y, 'Notas')
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(50, 50, 50)
    const lines = doc.splitTextToSize(config.notes, 180)
    doc.text(lines, 16, y + 2)
  }

  addFooter(doc, 1)
  doc.save(`Reporte_CT_${config.projectName.replace(/\s/g, '_')}_${config.date}.pdf`)
}
