"use client"

import { useState } from "react"
import { Calendar, ChevronLeft, ChevronRight, Clock, TrendingUp, Plus, FolderOpen, CheckCircle2, RefreshCw, LayoutGrid } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

// Mock data for time entries
const timeEntries = [
  { 
    id: 1, 
    task: "Arquitetura de Design System", 
    project: "Projeto Phoenix", 
    status: "completed",
    startTime: "09:00", 
    endTime: "12:00",
    startHour: 9,
    duration: 3,
    color: "#10b981"
  },
  { 
    id: 2, 
    task: "Almoco e Sincronizacao de Equipe", 
    project: null, 
    status: "non-billable",
    startTime: "12:00", 
    endTime: "13:00",
    startHour: 12,
    duration: 1,
    color: "#6b7280"
  },
  { 
    id: 3, 
    task: "Integracao de API e Documentacao", 
    project: "Infraestrutura Interna", 
    status: "in_review",
    startTime: "14:00", 
    endTime: "18:00",
    startHour: 14,
    duration: 4,
    color: "#10b981"
  },
]

const formatDate = (date: Date) => {
  return date.toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "short",
    year: "numeric"
  })
}

export default function HoursPage() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  
  const totalMinutes = timeEntries.reduce((acc, entry) => acc + entry.duration * 60, 0)
  const totalHours = Math.floor(totalMinutes / 60)
  const remainingMinutes = totalMinutes % 60

  const goToYesterday = () => {
    const newDate = new Date(selectedDate)
    newDate.setDate(newDate.getDate() - 1)
    setSelectedDate(newDate)
  }
  const goToToday = () => setSelectedDate(new Date())

  const isToday = selectedDate.toDateString() === new Date().toDateString()

  // Calculate position and width for timeline entries
  const getTimelinePosition = (startHour: number) => ((startHour / 24) * 100)
  const getTimelineWidth = (duration: number) => ((duration / 24) * 100)

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Horas Trabalhadas</h1>
            <p className="text-muted-foreground">
              Visualize e gerencie seus dados temporais profissionais.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={goToYesterday}
              className="border-border text-foreground hover:bg-muted"
            >
              Ontem
            </Button>
            <Button
              variant={isToday ? "default" : "outline"}
              onClick={goToToday}
              className={isToday 
                ? "bg-primary hover:bg-primary/90 text-primary-foreground" 
                : "border-border text-foreground hover:bg-muted"
              }
            >
              Hoje
            </Button>
            <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-lg">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-foreground text-sm">{formatDate(selectedDate)}</span>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Total Hours Card */}
          <Card className="bg-card border-border border-l-4 border-l-success">
            <CardContent className="p-6">
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium mb-2">VISAO GERAL</p>
              <div className="flex items-baseline gap-1">
                <h3 className="text-4xl font-bold text-foreground">{totalHours}h</h3>
                <span className="text-2xl font-bold text-foreground">{remainingMinutes}m</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">Tempo total registrado hoje</p>
              <div className="flex items-center gap-1 mt-3 text-success text-sm">
                <TrendingUp className="w-4 h-4" />
                <span>+12% em relacao a semana passada</span>
              </div>
            </CardContent>
          </Card>

          {/* Sessions Card */}
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium mb-2">SESSOES</p>
              <h3 className="text-4xl font-bold text-foreground">{timeEntries.length} Slots</h3>
              <div className="flex gap-1 mt-4">
                {timeEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium"
                    style={{ backgroundColor: entry.color + "30", color: entry.color }}
                  >
                    {entry.task.substring(0, 2).toUpperCase()}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Focus Card */}
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium mb-2">FOCO</p>
              <h3 className="text-4xl font-bold text-foreground">92%</h3>
              <div className="mt-4">
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-success rounded-full" style={{ width: "92%" }} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Timeline Bar */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-foreground flex items-center gap-2">
                <LayoutGrid className="w-5 h-5 text-muted-foreground" />
                Linha do Tempo Diaria
              </CardTitle>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-success" />
                  <span className="text-muted-foreground">Trabalhado</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-success/40" />
                  <span className="text-muted-foreground">Parcial</span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Single Horizontal Timeline Bar */}
            <div className="relative">
              {/* Background bar */}
              <div className="h-12 bg-muted/30 rounded-lg relative overflow-hidden">
                {/* Time entries as segments */}
                {timeEntries.map((entry) => (
                  <Tooltip key={entry.id}>
                    <TooltipTrigger asChild>
                      <div
                        className="absolute top-0 bottom-0 rounded cursor-pointer transition-all hover:brightness-110"
                        style={{
                          left: `${getTimelinePosition(entry.startHour)}%`,
                          width: `${getTimelineWidth(entry.duration)}%`,
                          backgroundColor: entry.status === "non-billable" ? "#6b7280" : "#10b981",
                          opacity: entry.status === "non-billable" ? 0.5 : 1
                        }}
                      />
                    </TooltipTrigger>
                    <TooltipContent className="bg-popover text-popover-foreground border-border">
                      <div className="text-center">
                        <p className="font-semibold">{entry.task}</p>
                        <p className="text-muted-foreground">{entry.startTime} - {entry.endTime}</p>
                        <p className="text-success">{entry.duration}h</p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>
              
              {/* Hour Labels */}
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>23:59</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Time Entries List */}
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-foreground">Detalhes da Linha do Tempo</CardTitle>
              <Button variant="ghost" className="text-success hover:text-success/80 hover:bg-success/10">
                <Plus className="w-4 h-4 mr-2" />
                Entrada Manual
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {timeEntries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center gap-6 p-4 rounded-lg hover:bg-muted/50 transition-smooth"
              >
                {/* Time Column */}
                <div className="text-center w-24 flex-shrink-0">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">INICIO</p>
                  <p className="text-2xl font-bold text-foreground">{entry.startTime}</p>
                </div>

                {/* Divider */}
                <div className="w-px h-12 bg-border" />

                {/* Task Details */}
                <div className="flex-1 min-w-0">
                  <h4 className={`font-medium text-lg ${entry.status === "non-billable" ? "text-muted-foreground italic" : "text-foreground"}`}>
                    {entry.task}
                  </h4>
                  <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                    {entry.project && (
                      <>
                        <div className="flex items-center gap-1">
                          <FolderOpen className="w-4 h-4" />
                          <span>{entry.project}</span>
                        </div>
                        <span>•</span>
                      </>
                    )}
                    {entry.status === "completed" && (
                      <div className="flex items-center gap-1 text-success">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Concluido</span>
                      </div>
                    )}
                    {entry.status === "in_review" && (
                      <div className="flex items-center gap-1 text-[#f59e0b]">
                        <RefreshCw className="w-4 h-4" />
                        <span>Em Revisao</span>
                      </div>
                    )}
                    {entry.status === "non-billable" && (
                      <span>Nao faturavel</span>
                    )}
                  </div>
                </div>

                {/* Duration Column */}
                <div className="text-right flex-shrink-0">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">Duracao</p>
                  <p className="text-xl font-bold text-success">{entry.duration}h 00m</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  )
}
