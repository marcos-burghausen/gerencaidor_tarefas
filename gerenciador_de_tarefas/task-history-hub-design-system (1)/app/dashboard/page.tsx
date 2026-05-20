"use client"

import { useState } from "react"
import { 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp,
  Calendar,
  MoreHorizontal,
  Play,
  Pause,
  ArrowUpRight,
  Search,
  Filter,
  X,
  ChevronDown,
  ChevronUp,
  Edit2,
  Save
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const stats = [
  {
    title: "Total de Tarefas",
    value: "37",
    change: "+5",
    changeType: "neutral",
    icon: CheckCircle2,
    iconBg: "bg-muted",
    iconColor: "text-foreground",
  },
  {
    title: "A Fazer",
    value: "12",
    change: "-3",
    changeType: "positive",
    icon: AlertCircle,
    iconBg: "bg-primary/20",
    iconColor: "text-primary",
  },
  {
    title: "Em Andamento",
    value: "8",
    change: "+2",
    changeType: "neutral",
    icon: Clock,
    iconBg: "bg-[#f59e0b]/20",
    iconColor: "text-[#f59e0b]",
  },
  {
    title: "Concluídas",
    value: "17",
    change: "+6",
    changeType: "positive",
    icon: TrendingUp,
    iconBg: "bg-success/20",
    iconColor: "text-success",
  },
]

const tasks = [
  {
    id: 1,
    title: "Redesign da página de login",
    description: "Atualizar o design da página de login seguindo o novo design system, incluindo dark mode e animações suaves.",
    project: "Website Corporativo",
    projectColor: "#3b82f6",
    priority: "high",
    status: "in_progress",
    timeSpent: "2h 30m",
    dueDate: "2024-03-15",
    assignee: "João Silva",
    progress: [
      { id: 1, text: "Criar wireframe", done: true },
      { id: 2, text: "Desenvolver componentes", done: true },
      { id: 3, text: "Implementar animações", done: false },
      { id: 4, text: "Testes de responsividade", done: false },
    ],
    notes: [
      { id: 1, text: "Usar Inter como fonte principal", date: "10 Mar" },
      { id: 2, text: "Verificar contraste de cores", date: "11 Mar" },
    ],
  },
  {
    id: 2,
    title: "Implementar autenticação JWT",
    description: "Configurar autenticação baseada em JWT no backend com refresh tokens e controle de sessão.",
    project: "API Backend",
    projectColor: "#8b5cf6",
    priority: "high",
    status: "todo",
    timeSpent: "0m",
    dueDate: "2024-03-18",
    assignee: "Pedro Lima",
    progress: [],
    notes: [],
  },
  {
    id: 3,
    title: "Revisar documentação técnica",
    description: "Atualizar a documentação da API com os novos endpoints e exemplos de uso.",
    project: "Documentação",
    projectColor: "#f59e0b",
    priority: "medium",
    status: "completed",
    timeSpent: "1h 15m",
    dueDate: "2024-03-12",
    assignee: "Maria Costa",
    progress: [
      { id: 1, text: "Revisar endpoints", done: true },
      { id: 2, text: "Adicionar exemplos", done: true },
    ],
    notes: [],
  },
  {
    id: 4,
    title: "Corrigir bug no formulário de contato",
    description: "O formulário não está validando corretamente o campo de email em alguns navegadores.",
    project: "Website Corporativo",
    projectColor: "#3b82f6",
    priority: "low",
    status: "in_progress",
    timeSpent: "45m",
    dueDate: "2024-03-20",
    assignee: "João Silva",
    progress: [
      { id: 1, text: "Identificar o bug", done: true },
      { id: 2, text: "Corrigir validação", done: false },
    ],
    notes: [
      { id: 1, text: "Bug reportado no Safari e Firefox", date: "12 Mar" },
    ],
  },
  {
    id: 5,
    title: "Criar componentes de UI",
    description: "Desenvolver os componentes básicos do design system: buttons, inputs, cards, modals.",
    project: "Design System",
    projectColor: "#10b981",
    priority: "medium",
    status: "todo",
    timeSpent: "0m",
    dueDate: "2024-03-25",
    assignee: "Ana Lucia",
    progress: [],
    notes: [],
  },
]

const projects = [
  { name: "Website Corporativo", tasks: 12, completed: 8, color: "bg-primary" },
  { name: "API Backend", tasks: 8, completed: 3, color: "bg-secondary" },
  { name: "Design System", tasks: 15, completed: 10, color: "bg-success" },
  { name: "Documentação", tasks: 5, completed: 5, color: "bg-[#f59e0b]" },
]

const priorityColors = {
  high: "bg-destructive/20 text-destructive border-destructive/30",
  medium: "bg-[#f59e0b]/20 text-[#f59e0b] border-[#f59e0b]/30",
  low: "bg-success/20 text-success border-success/30",
}

const priorityLabels = {
  high: "Alta",
  medium: "Média",
  low: "Baixa",
}

const statusColors = {
  todo: "bg-muted text-muted-foreground",
  in_progress: "bg-primary/20 text-primary",
  completed: "bg-success/20 text-success",
}

const statusLabels = {
  todo: "A Fazer",
  in_progress: "Em Progresso",
  completed: "Concluído",
}

export default function DashboardPage() {
  const [activeTimer, setActiveTimer] = useState<number | null>(null)
  const [expandedTask, setExpandedTask] = useState<number | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [priorityFilter, setPriorityFilter] = useState<string>("all")
  const [projectFilter, setProjectFilter] = useState<string>("all")
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false)
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    project: "",
    priority: "medium",
    dueDate: "",
  })

  const clearFilters = () => {
    setSearchQuery("")
    setStatusFilter("all")
    setPriorityFilter("all")
    setProjectFilter("all")
  }

  const hasFilters = searchQuery || statusFilter !== "all" || priorityFilter !== "all" || projectFilter !== "all"

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.project.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || task.status === statusFilter
    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter
    const matchesProject = projectFilter === "all" || task.project === projectFilter
    return matchesSearch && matchesStatus && matchesPriority && matchesProject
  })

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Bem-vindo de volta! Aqui está um resumo da sua semana.
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground transition-smooth">
          <Plus className="w-4 h-4 mr-2" />
          Nova Tarefa
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="bg-card border-border hover:border-primary/50 transition-smooth">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className={`p-2 rounded-lg ${stat.iconBg}`}>
                    <Icon className={`w-5 h-5 ${stat.iconColor}`} />
                  </div>
                  <span className={`text-sm font-medium ${
                    stat.changeType === "positive" ? "text-success" : "text-muted-foreground"
                  }`}>
                    {stat.change}
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="text-2xl font-bold text-foreground">{stat.value}</h3>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Filters Section */}
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar tarefas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-muted border-border focus:border-primary focus:ring-primary transition-smooth"
              />
            </div>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full lg:w-[160px] bg-muted border-border">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="all">Todos Status</SelectItem>
                <SelectItem value="todo">A Fazer</SelectItem>
                <SelectItem value="in_progress">Em Progresso</SelectItem>
                <SelectItem value="completed">Concluído</SelectItem>
              </SelectContent>
            </Select>

            {/* Priority Filter */}
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-full lg:w-[160px] bg-muted border-border">
                <SelectValue placeholder="Prioridade" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="all">Todas Prioridades</SelectItem>
                <SelectItem value="high">Alta</SelectItem>
                <SelectItem value="medium">Média</SelectItem>
                <SelectItem value="low">Baixa</SelectItem>
              </SelectContent>
            </Select>

            {/* Project Filter */}
            <Select value={projectFilter} onValueChange={setProjectFilter}>
              <SelectTrigger className="w-full lg:w-[180px] bg-muted border-border">
                <SelectValue placeholder="Projeto" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="all">Todos Projetos</SelectItem>
                {projects.map((project) => (
                  <SelectItem key={project.name} value={project.name}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Clear Filters */}
            {hasFilters && (
              <Button
                variant="ghost"
                onClick={clearFilters}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4 mr-2" />
                Limpar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tasks List */}
        <Card className="lg:col-span-2 bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-foreground">Tarefas</CardTitle>
              <CardDescription className="text-muted-foreground">
                {filteredTasks.length} tarefas encontradas
              </CardDescription>
            </div>
            <Button variant="ghost" className="text-primary hover:text-primary/80 hover:bg-transparent">
              Ver todas
              <ArrowUpRight className="w-4 h-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredTasks.map((task) => {
                const isExpanded = expandedTask === task.id
                return (
                  <div
                    key={task.id}
                    className="rounded-lg bg-muted/50 hover:bg-muted transition-smooth overflow-hidden"
                  >
                    {/* Collapsed View */}
                    <div
                      className="flex items-center gap-4 p-4 cursor-pointer"
                      onClick={() => setExpandedTask(isExpanded ? null : task.id)}
                    >
                      {/* Project Color Pill */}
                      <div
                        className="w-1 h-12 rounded-full flex-shrink-0"
                        style={{ backgroundColor: task.projectColor }}
                      />

                      {/* Timer Control */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setActiveTimer(activeTimer === task.id ? null : task.id)
                        }}
                        className={`p-2 rounded-lg transition-smooth flex-shrink-0 ${
                          activeTimer === task.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-card text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {activeTimer === task.id ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </button>

                      {/* Task Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-muted-foreground">{task.project}</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-medium text-foreground">{task.title}</h4>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="hidden sm:flex items-center gap-2">
                        <Badge className={statusColors[task.status as keyof typeof statusColors]}>
                          {statusLabels[task.status as keyof typeof statusLabels]}
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={priorityColors[task.priority as keyof typeof priorityColors]}
                        >
                          {priorityLabels[task.priority as keyof typeof priorityLabels]}
                        </Badge>
                      </div>

                      {/* Expand Icon */}
                      <div className="text-muted-foreground">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </div>
                    </div>

                    {/* Expanded View */}
                    {isExpanded && (
                      <div className="px-4 pb-4 pt-0 border-t border-border mt-0 space-y-4">
                        {/* Description */}
                        <div className="pt-4">
                          <p className="text-sm text-muted-foreground">{task.description}</p>
                        </div>

                        {/* Editable Fields */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">Status</Label>
                            <Select defaultValue={task.status}>
                              <SelectTrigger className="bg-card border-border">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-popover border-border">
                                <SelectItem value="todo">A Fazer</SelectItem>
                                <SelectItem value="in_progress">Em Progresso</SelectItem>
                                <SelectItem value="completed">Concluído</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">Prioridade</Label>
                            <Select defaultValue={task.priority}>
                              <SelectTrigger className="bg-card border-border">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-popover border-border">
                                <SelectItem value="high">Alta</SelectItem>
                                <SelectItem value="medium">Média</SelectItem>
                                <SelectItem value="low">Baixa</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">Prazo</Label>
                            <Input
                              type="date"
                              defaultValue={task.dueDate}
                              className="bg-card border-border"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">Atribuído a</Label>
                            <Input
                              defaultValue={task.assignee}
                              className="bg-card border-border"
                            />
                          </div>
                        </div>

                        {/* Progress Section */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs text-muted-foreground">Progresso</Label>
                            <Button variant="ghost" size="sm" className="h-6 text-xs text-primary">
                              <Plus className="w-3 h-3 mr-1" />
                              Adicionar
                            </Button>
                          </div>
                          {task.progress.length > 0 ? (
                            <div className="space-y-1">
                              {task.progress.map((item) => (
                                <div
                                  key={item.id}
                                  className={`flex items-center gap-2 text-sm ${
                                    item.done ? "text-muted-foreground line-through" : "text-foreground"
                                  }`}
                                >
                                  <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                                    item.done ? "bg-success border-success" : "border-border"
                                  }`}>
                                    {item.done && <CheckCircle2 className="w-3 h-3 text-success-foreground" />}
                                  </div>
                                  {item.text}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground italic">Nenhum item de progresso</p>
                          )}
                        </div>

                        {/* Time Section */}
                        <div className="space-y-2">
                          <Label className="text-xs text-muted-foreground">Tempo</Label>
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-muted-foreground" />
                              <span className="text-foreground font-medium">{task.timeSpent}</span>
                              <span className="text-muted-foreground">registrado</span>
                            </div>
                          </div>
                        </div>

                        {/* Notes Section */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs text-muted-foreground">Notas</Label>
                            <Button variant="ghost" size="sm" className="h-6 text-xs text-primary">
                              <Plus className="w-3 h-3 mr-1" />
                              Adicionar
                            </Button>
                          </div>
                          {task.notes.length > 0 ? (
                            <div className="space-y-2">
                              {task.notes.map((note) => (
                                <div
                                  key={note.id}
                                  className="text-sm p-2 bg-card rounded border border-border"
                                >
                                  <p className="text-foreground">{note.text}</p>
                                  <p className="text-xs text-muted-foreground mt-1">{note.date}</p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground italic">Nenhuma nota</p>
                          )}
                        </div>

                        {/* Save Button */}
                        <div className="flex justify-end pt-2">
                          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                            <Save className="w-4 h-4 mr-2" />
                            Salvar alterações
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}

              {filteredTasks.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Nenhuma tarefa encontrada com os filtros aplicados.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Projects Overview */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Projetos</CardTitle>
            <CardDescription className="text-muted-foreground">
              Progresso dos seus projetos ativos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {projects.map((project) => {
                const progress = Math.round((project.completed / project.tasks) * 100)
                return (
                  <div key={project.name} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${project.color}`} />
                        <span className="font-medium text-foreground">{project.name}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {project.completed}/{project.tasks}
                      </span>
                    </div>
                    <Progress 
                      value={progress} 
                      className="h-2 bg-muted"
                    />
                  </div>
                )
              })}
            </div>

            <Button 
              variant="outline" 
              className="w-full mt-6 border-border text-foreground hover:bg-muted transition-smooth"
            >
              <Plus className="w-4 h-4 mr-2" />
              Novo Projeto
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Timer Card */}
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/20">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Tempo Total Trabalhado Hoje</h3>
                <p className="text-sm text-muted-foreground">
                  Continue registrando seu tempo de trabalho
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-3xl font-mono font-bold text-foreground">
                05:32:18
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                <span className="text-sm text-success">Ativo</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
