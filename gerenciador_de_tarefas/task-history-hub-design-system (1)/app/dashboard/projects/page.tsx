"use client"

import { useState } from "react"
import { 
  Plus, 
  MoreHorizontal, 
  Clock, 
  CheckCircle2, 
  FolderKanban,
  Search,
  Grid3X3,
  List,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const projects = [
  {
    id: 1,
    name: "Website Corporativo",
    description: "Redesign completo do site institucional com foco em UX e performance.",
    color: "#3b82f6",
    tasks: { total: 24, completed: 18 },
    hours: "48h 30m",
    members: ["JS", "MC", "PL"],
    status: "active",
    dueDate: "15 Mar 2024",
  },
  {
    id: 2,
    name: "API Backend",
    description: "Desenvolvimento da API RESTful para integração com aplicativos mobile.",
    color: "#8b5cf6",
    tasks: { total: 15, completed: 8 },
    hours: "32h 15m",
    members: ["JS", "AL"],
    status: "active",
    dueDate: "30 Mar 2024",
  },
  {
    id: 3,
    name: "Design System",
    description: "Criação de biblioteca de componentes reutilizáveis para toda a empresa.",
    color: "#10b981",
    tasks: { total: 30, completed: 30 },
    hours: "65h 00m",
    members: ["MC", "PL", "RA"],
    status: "completed",
    dueDate: "Concluído",
  },
  {
    id: 4,
    name: "Documentação",
    description: "Documentação técnica de todos os projetos e processos internos.",
    color: "#f59e0b",
    tasks: { total: 12, completed: 9 },
    hours: "18h 45m",
    members: ["JS"],
    status: "active",
    dueDate: "20 Abr 2024",
  },
  {
    id: 5,
    name: "App Mobile",
    description: "Aplicativo mobile híbrido para clientes com acesso ao portal.",
    color: "#ef4444",
    tasks: { total: 40, completed: 12 },
    hours: "28h 00m",
    members: ["AL", "MC", "JS", "PL"],
    status: "active",
    dueDate: "15 Mai 2024",
  },
  {
    id: 6,
    name: "Dashboard Analytics",
    description: "Painel administrativo com métricas e relatórios em tempo real.",
    color: "#06b6d4",
    tasks: { total: 20, completed: 5 },
    hours: "12h 30m",
    members: ["JS", "RA"],
    status: "paused",
    dueDate: "Em pausa",
  },
]

const projectColors = [
  "#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", 
  "#06b6d4", "#ec4899", "#84cc16", "#f97316", "#6366f1"
]

export default function ProjectsPage() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [searchQuery, setSearchQuery] = useState("")
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [selectedColor, setSelectedColor] = useState(projectColors[0])

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    project.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const statusColors = {
    active: "bg-success/20 text-success",
    completed: "bg-primary/20 text-primary",
    paused: "bg-[#f59e0b]/20 text-[#f59e0b]",
  }

  const statusLabels = {
    active: "Ativo",
    completed: "Concluído",
    paused: "Pausado",
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Projetos</h1>
          <p className="text-muted-foreground">
            Gerencie seus projetos e acompanhe o progresso
          </p>
        </div>
        <Button 
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground transition-smooth"
        >
          <Plus className="w-4 h-4 mr-2" />
          Novo Projeto
        </Button>
      </div>

      {/* Filters & View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar projetos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-card border-border focus:border-primary focus:ring-primary transition-smooth"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === "grid" ? "default" : "outline"}
            size="icon"
            onClick={() => setViewMode("grid")}
            className={viewMode === "grid" 
              ? "bg-primary hover:bg-primary/90 text-primary-foreground" 
              : "border-border text-foreground hover:bg-muted"
            }
          >
            <Grid3X3 className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="icon"
            onClick={() => setViewMode("list")}
            className={viewMode === "list" 
              ? "bg-primary hover:bg-primary/90 text-primary-foreground" 
              : "border-border text-foreground hover:bg-muted"
            }
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Projects Grid/List */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((project) => {
            const progress = Math.round((project.tasks.completed / project.tasks.total) * 100)
            return (
              <Card 
                key={project.id} 
                className="bg-card border-border hover:border-primary/50 transition-smooth group cursor-pointer"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-4 h-4 rounded-full flex-shrink-0"
                        style={{ backgroundColor: project.color }}
                      />
                      <div>
                        <CardTitle className="text-foreground text-lg group-hover:text-primary transition-smooth">
                          {project.name}
                        </CardTitle>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="opacity-0 group-hover:opacity-100 transition-smooth"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-popover border-border">
                        <DropdownMenuItem className="text-foreground hover:bg-muted">
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-foreground hover:bg-muted">
                          Duplicar
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-foreground hover:bg-muted">
                          Arquivar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-border" />
                        <DropdownMenuItem className="text-destructive hover:bg-destructive/10">
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <CardDescription className="text-muted-foreground line-clamp-2 mt-2">
                    {project.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Status Badge */}
                  <Badge className={statusColors[project.status as keyof typeof statusColors]}>
                    {statusLabels[project.status as keyof typeof statusLabels]}
                  </Badge>

                  {/* Progress */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Progresso</span>
                      <span className="text-foreground font-medium">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2 bg-muted" />
                  </div>

                  {/* Metrics */}
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{project.tasks.completed}/{project.tasks.total} tarefas</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{project.hours}</span>
                    </div>
                  </div>

                  {/* Members & Due Date */}
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <div className="flex -space-x-2">
                      {project.members.slice(0, 3).map((member, index) => (
                        <div
                          key={index}
                          className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center border-2 border-card"
                        >
                          <span className="text-xs font-medium text-secondary-foreground">
                            {member}
                          </span>
                        </div>
                      ))}
                      {project.members.length > 3 && (
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center border-2 border-card">
                          <span className="text-xs font-medium text-muted-foreground">
                            +{project.members.length - 3}
                          </span>
                        </div>
                      )}
                    </div>
                    <span className="text-sm text-muted-foreground">{project.dueDate}</span>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="bg-card border-border">
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {filteredProjects.map((project) => {
                const progress = Math.round((project.tasks.completed / project.tasks.total) * 100)
                return (
                  <div
                    key={project.id}
                    className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-smooth cursor-pointer group"
                  >
                    <div 
                      className="w-3 h-12 rounded-full flex-shrink-0"
                      style={{ backgroundColor: project.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <h3 className="font-medium text-foreground group-hover:text-primary transition-smooth">
                          {project.name}
                        </h3>
                        <Badge className={statusColors[project.status as keyof typeof statusColors]}>
                          {statusLabels[project.status as keyof typeof statusLabels]}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground truncate mt-1">
                        {project.description}
                      </p>
                    </div>
                    <div className="hidden md:flex items-center gap-8">
                      <div className="text-center">
                        <p className="text-sm font-medium text-foreground">
                          {project.tasks.completed}/{project.tasks.total}
                        </p>
                        <p className="text-xs text-muted-foreground">Tarefas</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium text-foreground">{project.hours}</p>
                        <p className="text-xs text-muted-foreground">Horas</p>
                      </div>
                      <div className="w-32">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-muted-foreground">Progresso</span>
                          <span className="text-foreground">{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-1.5 bg-muted" />
                      </div>
                    </div>
                    <div className="flex -space-x-2">
                      {project.members.slice(0, 3).map((member, index) => (
                        <div
                          key={index}
                          className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center border-2 border-card"
                        >
                          <span className="text-xs font-medium text-secondary-foreground">
                            {member}
                          </span>
                        </div>
                      ))}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="opacity-0 group-hover:opacity-100 transition-smooth"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-popover border-border">
                        <DropdownMenuItem className="text-foreground hover:bg-muted">
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-foreground hover:bg-muted">
                          Duplicar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-border" />
                        <DropdownMenuItem className="text-destructive hover:bg-destructive/10">
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create Project Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="bg-card border-border sm:max-w-[600px] p-0 gap-0">
          <div className="p-6 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium mb-2">PROJETOS</p>
              <h2 className="text-2xl font-semibold text-foreground">Contextos ativos</h2>
            </div>
            
            <div className="space-y-4">
              {/* Project Name Input */}
              <Input
                placeholder="Nome do projeto"
                className="h-12 bg-muted border-border focus:border-primary text-foreground placeholder:text-muted-foreground"
              />

              {/* Project Scope/Objective Textarea */}
              <Textarea
                placeholder="Escopo ou objetivo"
                className="min-h-[100px] bg-muted border-border focus:border-primary text-foreground placeholder:text-muted-foreground resize-none"
              />

              {/* Color Selection */}
              <div className="flex items-center gap-3">
                <div className="flex gap-2">
                  {projectColors.slice(0, 5).map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-6 h-6 rounded-full transition-smooth ${
                        selectedColor === color 
                          ? "ring-2 ring-offset-2 ring-offset-card ring-foreground" 
                          : "hover:scale-110"
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="flex-1" />
                <Button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-6"
                >
                  Criar projeto
                </Button>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-border" />

            {/* Existing Projects List */}
            <div className="space-y-3">
              {filteredProjects.slice(0, 3).map((project) => (
                <div
                  key={project.id}
                  className="p-4 rounded-lg bg-muted/50 hover:bg-muted transition-smooth cursor-pointer"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <h4 className="font-medium text-foreground">{project.name}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-1">{project.description}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Criado em {new Date().toLocaleDateString("pt-BR", { 
                      day: "numeric", 
                      month: "short", 
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
