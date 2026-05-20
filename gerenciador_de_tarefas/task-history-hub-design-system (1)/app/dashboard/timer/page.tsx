"use client"

import { useState, useEffect, useCallback } from "react"
import { 
  Play, 
  Pause, 
  RotateCcw,
  Coffee,
  Target,
  Clock,
  CheckCircle2,
  TrendingUp,
  Calendar
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"

const tasks = [
  { id: 1, name: "Redesign da página de login", project: "Website Corporativo" },
  { id: 2, name: "Implementar autenticação JWT", project: "API Backend" },
  { id: 3, name: "Criar componentes de UI", project: "Design System" },
  { id: 4, name: "Otimizar consultas do banco", project: "API Backend" },
  { id: 5, name: "Configurar CI/CD pipeline", project: "DevOps" },
]

const todayStats = {
  totalTime: "4h 32m",
  sessionsCompleted: 6,
  tasksCompleted: 3,
  focusScore: 85,
}

const recentSessions = [
  { task: "Redesign da página de login", duration: "25m", time: "10:30", type: "focus" },
  { task: "Pausa", duration: "5m", time: "10:55", type: "break" },
  { task: "Redesign da página de login", duration: "25m", time: "11:00", type: "focus" },
  { task: "Pausa longa", duration: "15m", time: "11:25", type: "long-break" },
  { task: "Implementar autenticação JWT", duration: "25m", time: "11:40", type: "focus" },
]

type TimerMode = "focus" | "short-break" | "long-break"

const timerModes = {
  focus: { label: "Foco", duration: 25 * 60, color: "text-primary", bgColor: "bg-primary/20" },
  "short-break": { label: "Pausa Curta", duration: 5 * 60, color: "text-success", bgColor: "bg-success/20" },
  "long-break": { label: "Pausa Longa", duration: 15 * 60, color: "text-secondary", bgColor: "bg-secondary/20" },
}

export default function TimerPage() {
  const [mode, setMode] = useState<TimerMode>("focus")
  const [timeLeft, setTimeLeft] = useState(timerModes[mode].duration)
  const [isRunning, setIsRunning] = useState(false)
  const [selectedTask, setSelectedTask] = useState<string>("")
  const [completedPomodoros, setCompletedPomodoros] = useState(0)

  const progress = ((timerModes[mode].duration - timeLeft) / timerModes[mode].duration) * 100

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }, [])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      setIsRunning(false)
      if (mode === "focus") {
        setCompletedPomodoros((prev) => prev + 1)
        // Auto switch to break
        const newMode = completedPomodoros > 0 && (completedPomodoros + 1) % 4 === 0 ? "long-break" : "short-break"
        setMode(newMode)
        setTimeLeft(timerModes[newMode].duration)
      } else {
        setMode("focus")
        setTimeLeft(timerModes.focus.duration)
      }
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, timeLeft, mode, completedPomodoros])

  const handleModeChange = (newMode: TimerMode) => {
    setMode(newMode)
    setTimeLeft(timerModes[newMode].duration)
    setIsRunning(false)
  }

  const handleReset = () => {
    setTimeLeft(timerModes[mode].duration)
    setIsRunning(false)
  }

  const toggleTimer = () => {
    setIsRunning(!isRunning)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Cronômetro</h1>
        <p className="text-muted-foreground">
          Use a técnica Pomodoro para aumentar sua produtividade
        </p>
      </div>

      {/* Main Timer Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timer Card */}
        <Card className="lg:col-span-2 bg-card border-border">
          <CardContent className="p-8">
            {/* Mode Selector */}
            <div className="flex justify-center gap-2 mb-8">
              {(Object.keys(timerModes) as TimerMode[]).map((m) => (
                <Button
                  key={m}
                  variant={mode === m ? "default" : "ghost"}
                  onClick={() => handleModeChange(m)}
                  className={`transition-smooth ${
                    mode === m 
                      ? `${timerModes[m].bgColor} ${timerModes[m].color} hover:${timerModes[m].bgColor}` 
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {m === "focus" && <Target className="w-4 h-4 mr-2" />}
                  {m === "short-break" && <Coffee className="w-4 h-4 mr-2" />}
                  {m === "long-break" && <Coffee className="w-4 h-4 mr-2" />}
                  {timerModes[m].label}
                </Button>
              ))}
            </div>

            {/* Timer Display */}
            <div className="flex flex-col items-center">
              <div className="relative w-64 h-64 mb-8">
                {/* Progress Ring Background */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="128"
                    cy="128"
                    r="120"
                    className="fill-none stroke-muted"
                    strokeWidth="8"
                  />
                  <circle
                    cx="128"
                    cy="128"
                    r="120"
                    className={`fill-none transition-all duration-300 ${
                      mode === "focus" ? "stroke-primary" : mode === "short-break" ? "stroke-success" : "stroke-secondary"
                    }`}
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 120}
                    strokeDashoffset={2 * Math.PI * 120 * (1 - progress / 100)}
                    strokeLinecap="round"
                  />
                </svg>
                {/* Time Display */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-6xl font-bold font-mono ${timerModes[mode].color}`}>
                    {formatTime(timeLeft)}
                  </span>
                  <span className="text-muted-foreground mt-2">{timerModes[mode].label}</span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleReset}
                  className="w-12 h-12 border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth"
                >
                  <RotateCcw className="w-5 h-5" />
                </Button>
                <Button
                  size="lg"
                  onClick={toggleTimer}
                  className={`w-32 h-14 text-lg font-semibold transition-smooth ${
                    mode === "focus" 
                      ? "bg-primary hover:bg-primary/90" 
                      : mode === "short-break"
                      ? "bg-success hover:bg-success/90"
                      : "bg-secondary hover:bg-secondary/90"
                  } text-white`}
                >
                  {isRunning ? (
                    <>
                      <Pause className="w-5 h-5 mr-2" />
                      Pausar
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 mr-2" />
                      Iniciar
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Task Selector */}
            <div className="mt-8 max-w-md mx-auto">
              <Label className="text-foreground mb-2 block">Tarefa atual</Label>
              <Select value={selectedTask} onValueChange={setSelectedTask}>
                <SelectTrigger className="bg-background border-border">
                  <SelectValue placeholder="Selecione uma tarefa" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {tasks.map((task) => (
                    <SelectItem key={task.id} value={task.id.toString()} className="text-foreground">
                      <div className="flex flex-col">
                        <span>{task.name}</span>
                        <span className="text-xs text-muted-foreground">{task.project}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Pomodoro Counter */}
            <div className="flex justify-center gap-2 mt-8">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className={`w-4 h-4 rounded-full transition-smooth ${
                    i < completedPomodoros % 4 ? "bg-primary" : "bg-muted"
                  }`}
                />
              ))}
            </div>
            <p className="text-center text-sm text-muted-foreground mt-2">
              {completedPomodoros} pomodoros completos hoje
            </p>
          </CardContent>
        </Card>

        {/* Stats Sidebar */}
        <div className="space-y-6">
          {/* Today Stats */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Hoje
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Tempo Total</span>
                <span className="font-semibold text-foreground">{todayStats.totalTime}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Sessões</span>
                <span className="font-semibold text-foreground">{todayStats.sessionsCompleted}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Tarefas Concluídas</span>
                <span className="font-semibold text-foreground">{todayStats.tasksCompleted}</span>
              </div>
              <div className="pt-2 border-t border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-muted-foreground">Score de Foco</span>
                  <span className="font-semibold text-success">{todayStats.focusScore}%</span>
                </div>
                <Progress value={todayStats.focusScore} className="h-2 bg-muted" />
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-card border-border">
              <CardContent className="p-4 text-center">
                <div className="p-2 rounded-lg bg-primary/20 w-fit mx-auto mb-2">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <p className="text-2xl font-bold text-foreground">{todayStats.sessionsCompleted}</p>
                <p className="text-xs text-muted-foreground">Sessões</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="p-4 text-center">
                <div className="p-2 rounded-lg bg-success/20 w-fit mx-auto mb-2">
                  <CheckCircle2 className="w-5 h-5 text-success" />
                </div>
                <p className="text-2xl font-bold text-foreground">{todayStats.tasksCompleted}</p>
                <p className="text-xs text-muted-foreground">Concluídas</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Recent Sessions */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Sessões Recentes</CardTitle>
          <CardDescription className="text-muted-foreground">
            Histórico das suas sessões de hoje
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentSessions.map((session, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-smooth"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    session.type === "focus" 
                      ? "bg-primary/20" 
                      : session.type === "break" 
                      ? "bg-success/20" 
                      : "bg-secondary/20"
                  }`}>
                    {session.type === "focus" ? (
                      <Target className={`w-4 h-4 ${
                        session.type === "focus" ? "text-primary" : ""
                      }`} />
                    ) : (
                      <Coffee className={`w-4 h-4 ${
                        session.type === "break" ? "text-success" : "text-secondary"
                      }`} />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{session.task}</p>
                    <p className="text-sm text-muted-foreground">{session.time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={`${
                    session.type === "focus" 
                      ? "bg-primary/20 text-primary" 
                      : session.type === "break" 
                      ? "bg-success/20 text-success" 
                      : "bg-secondary/20 text-secondary"
                  }`}>
                    {session.duration}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
