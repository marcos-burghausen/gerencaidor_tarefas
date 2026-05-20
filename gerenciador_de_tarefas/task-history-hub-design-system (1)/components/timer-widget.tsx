"use client"

import { useState, useEffect, useRef } from "react"
import { Play, Pause, Square, Clock, ChevronUp, ChevronDown, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface TimerWidgetProps {
  className?: string
}

export function TimerWidget({ className }: TimerWidgetProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  const [time, setTime] = useState(0)
  const [currentTask, setCurrentTask] = useState<string | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTime((prev) => prev + 1)
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning])

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleStart = () => {
    setIsRunning(true)
    if (!currentTask) {
      setCurrentTask("Tarefa sem título")
    }
  }

  const handlePause = () => {
    setIsRunning(false)
  }

  const handleStop = () => {
    setIsRunning(false)
    setTime(0)
    setCurrentTask(null)
  }

  const recentTasks = [
    "Redesign da página de login",
    "Implementar autenticação JWT",
    "Revisar documentação técnica",
    "Corrigir bug no formulário",
  ]

  // Collapsed state (FAB style)
  if (!isExpanded) {
    return (
      <div className={cn("fixed bottom-20 right-6 z-50", className)}>
        <button
          onClick={() => setIsExpanded(true)}
          className={cn(
            "w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-105",
            isRunning
              ? "bg-primary text-primary-foreground animate-pulse"
              : "bg-card border border-border text-foreground hover:border-primary"
          )}
        >
          {isRunning ? (
            <div className="text-xs font-mono font-bold">
              {formatTime(time).slice(0, 5)}
            </div>
          ) : (
            <Clock className="w-6 h-6" />
          )}
        </button>
        {isRunning && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-success rounded-full animate-pulse" />
        )}
      </div>
    )
  }

  // Expanded state
  return (
    <div className={cn("fixed bottom-20 right-6 z-50", className)}>
      <div className="w-80 bg-card border border-border rounded-xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <span className="font-medium text-foreground text-sm">Cronômetro</span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="w-7 h-7 text-muted-foreground hover:text-foreground"
              onClick={() => setIsExpanded(false)}
            >
              <ChevronDown className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Timer Display */}
        <div className="p-6 text-center">
          <div className={cn(
            "text-4xl font-mono font-bold transition-smooth",
            isRunning ? "text-primary" : "text-foreground"
          )}>
            {formatTime(time)}
          </div>
          {currentTask && (
            <p className="mt-2 text-sm text-muted-foreground truncate">
              {currentTask}
            </p>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 px-4 pb-4">
          {!isRunning ? (
            <Button
              onClick={handleStart}
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground transition-smooth"
            >
              <Play className="w-4 h-4 mr-2" />
              {time > 0 ? "Continuar" : "Iniciar"}
            </Button>
          ) : (
            <Button
              onClick={handlePause}
              variant="outline"
              className="flex-1 border-border text-foreground hover:bg-muted transition-smooth"
            >
              <Pause className="w-4 h-4 mr-2" />
              Pausar
            </Button>
          )}
          {time > 0 && (
            <Button
              onClick={handleStop}
              variant="outline"
              size="icon"
              className="border-destructive/50 text-destructive hover:bg-destructive/10 transition-smooth"
            >
              <Square className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Recent Tasks */}
        {!currentTask && (
          <div className="px-4 pb-4 border-t border-border pt-4">
            <p className="text-xs text-muted-foreground mb-2">Tarefas recentes:</p>
            <div className="space-y-1">
              {recentTasks.slice(0, 3).map((task, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setCurrentTask(task)
                    handleStart()
                  }}
                  className="w-full text-left px-3 py-2 text-sm text-foreground bg-muted/50 hover:bg-muted rounded-lg transition-smooth truncate"
                >
                  {task}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Session Info */}
        {isRunning && (
          <div className="px-4 pb-4 border-t border-border pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Sessão ativa</span>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                <span className="text-success font-medium">Gravando</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
