'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { FileText } from 'lucide-react'
import type { ReportConfig } from '@/lib/pdf-report'

interface ReportConfigDialogProps {
  onGenerate: (config: ReportConfig) => void
  disabled?: boolean
}

export function ReportConfigDialog({ onGenerate, disabled }: ReportConfigDialogProps) {
  const [open, setOpen] = useState(false)
  const [config, setConfig] = useState<ReportConfig>({
    companyName: '',
    operatorName: '',
    projectName: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  })

  const handleGenerate = () => {
    onGenerate(config)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          className="border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
        >
          <FileText className="mr-2 h-4 w-4" />
          Generar Reporte PDF
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-foreground">Configuracion del Reporte</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="companyName" className="text-foreground">
              Nombre de la Empresa
            </Label>
            <Input
              id="companyName"
              value={config.companyName}
              onChange={(e) => setConfig({ ...config, companyName: e.target.value })}
              placeholder="Ej: Petroleos de Venezuela S.A."
              className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="operatorName" className="text-foreground">
              Nombre del Operador
            </Label>
            <Input
              id="operatorName"
              value={config.operatorName}
              onChange={(e) => setConfig({ ...config, operatorName: e.target.value })}
              placeholder="Ej: Ing. Juan Perez"
              className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="projectName" className="text-foreground">
              Nombre del Proyecto
            </Label>
            <Input
              id="projectName"
              value={config.projectName}
              onChange={(e) => setConfig({ ...config, projectName: e.target.value })}
              placeholder="Ej: Planta Procesadora - Unidad 100"
              className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="date" className="text-foreground">
              Fecha
            </Label>
            <Input
              id="date"
              type="date"
              value={config.date}
              onChange={(e) => setConfig({ ...config, date: e.target.value })}
              className="bg-secondary border-border text-foreground"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="notes" className="text-foreground">
              Notas Adicionales
            </Label>
            <Textarea
              id="notes"
              value={config.notes}
              onChange={(e) => setConfig({ ...config, notes: e.target.value })}
              placeholder="Observaciones, condiciones especiales, etc."
              rows={3}
              className="bg-secondary border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <Button
            onClick={handleGenerate}
            className="bg-primary text-primary-foreground hover:bg-primary/90 mt-2"
          >
            <FileText className="mr-2 h-4 w-4" />
            Generar PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
