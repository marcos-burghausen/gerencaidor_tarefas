"use client"

import { useState } from "react"
import { 
  Plus, 
  Search, 
  Filter, 
  Clock, 
  Calendar,
  MoreHorizontal,
  Play,
  Pause,
  CheckCircle2,
  Circle,
  ChevronDown,
  X,
  Tag,
  FolderKanban
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const initialTasks = [
  {
    id: 1,
    title: "Redesign da página de login",
    description: "Atualizar o design da página de login seguindo as novas diretrizes de marca",
    project: "Website Corporativo",
    priority: "high",
    status: "in_progress",
    timeSpent: "2h 30m",
    dueDate: "2024-01-15",
    tags: ["UI/UX", "Frontend"],
    completed: false,
  },
  {
    id: 2,
    title: "Implementar autenticação JWT",
    description: "Criar sistema de autenticação usando JSON Web Tokens",
    project: "API Backend",
    priority: "high",
    status: "todo",
    timeSpent: "0m",
    dueDate: "2024-01-16",
    tags: ["Backend", "Segurança"],
    completed: false,
  },
  {
    id: 3,
    title: "Revisar documentação técnica",
    description: "Revisar e atualizar a documentação da API",
    project: "Documentação",
    priority: "medium",
    status: "completed",
    timeSpent: "1h 15m",
    dueDate: "2024-01-14",
    tags: ["Docs"],
    completed: true,
  },
  {
    id: 4,
    title: "Corrigir bug no formulário de contato",
    description: "Resolver problema de validação no campo de email",
    project: "Website Corporativo",
    priority: "low",
    status: "in_progress",
    timeSpent: "45m",
    dueDate: "2024-01-18",
    tags: ["Bug", "Frontend"],
    completed: false,
  },
  {
    id: 5,
    title: "Criar componentes de UI",
    description: "Desenvolver componentes reutilizáveis para o design system",
    project: "Design System",
    priority: "medium",
    status: "todo",
    timeSpent: "0m",
    dueDate: "2024-01-20",
    tags: ["UI/UX", "Components"],
    completed: false,
  },
  {
    id: 6,
    title: "Otimizar consultas do banco de dados",
    description: "Melhorar performance das queries principais",
    project: "API Backend",
    priority: "high",
    status: "todo",
    timeSpent: "0m",
    dueDate: "2024-01-17",
    tags: ["Backend", "Performance"],
    completed: false,
  },
  {
    id: 7,
    title: "Configurar CI/CD pipeline",
    description: "Implementar pipeline de integração e deploy contínuo",
    project: "DevOps",
    priority: "medium",
    status: "in_progress",
    timeSpent: "3h 20m",
    dueDate: "2024-01-19",
    tags: ["DevOps", "Automação"],
    completed: false,
  },
  {
    id: 8,
    title: "Escrever testes unitários",
    description: "Criar testes para os principais módulos da aplicação",
    project: "API Backend",
    priority: "low",
    status: "todo",
    timeSpent: "0m",
    dueDate: "2024-01-22",
    tags: ["Testes", "Backend"],
    completed: false,
  },
]

const priorityConfig = {
  high: { label: "Alta", color: "bg-destructive/20 text-destructive border-destructive/30" },
  medium: { label: "Média", color: "bg-[#f59e0b]/20 text-[#f59e0b] border-[#f59e0b]/30" },
  low: { label: "Baixa", color: "bg-success/20 text-success border-success/30" },
}

const statusConfig = {
  todo: { label: "A Fazer", color: "bg-muted text-muted-foreground" },
  in_progress: { label: "Em Progresso", color: "bg-primary/20 text-primary" },
  completed: { label: "Concluído", color: "bg-success/20 text-success" },
}

const projects = [
  "Website Corporativo",
  "API Backend",
  "Design System",
  "Documentação",
  "DevOps",
]

export default function TasksPage() {
  const [tasks, setTasks] = useState(initialTasks)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [filterPriority, setFilterPriority] = useState<string>("all")
  const [activeTimer, setActiveTimer] = useState<number | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    project: "",
    priority: "medium",
    dueDate: "",
  })

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = filterStatus === "all" || task.status === filterStatus
    const matchesPriority = filterPriority === "all" || task.priority === filterPriority
    return matchesSearch && matchesStatus && matchesPriority
  })

  const toggleTaskComplete = (taskId: number) => {
    setTasks(tasks.map(task => 
      task.id === taskId 
        ? { 
            ...task, 
            completed: !task.completed, 
            status: task.completed ? "todo" : "completed" 
          } 
        : task
    ))
  }

  const handleCreateTask = () => {
    if (!newTask.title || !newTask.project) return

    const task = {
      id: Date.now(),
      ...newTask,
      status: "todo" as const,
      timeSpent: "0m",
      tags: [],
      completed: false,
    }

    setTasks([task, ...tasks])
    setNewTask({ title: "", description: "", project: "", priority: "medium", dueDate: "" })
    setIsDialogOpen(false)
  }

  const deleteTask = (taskId: number) => {
    setTasks(tasks.filter(task => task.id !== taskId))
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tarefas</h1>
          <p className="text-muted-foreground">
            Gerencie e organize suas tarefas de forma eficiente
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground transition-smooth">
              <Plus className="w-4 h-4 mr-2" />
              Nova Tarefa
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border sm:max-w-[600px] p-0 gap-0">
            <div className="p-6 space-y-6">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium mb-2">NOVA TASK</p>
                <h2 className="text-2xl font-semibold text-foreground">Registrar trabalho</h2>
              </div>
              
              <div className="space-y-4">
                {/* Project Select */}
                <Select 
                  value={newTask.project} 
                  onValueChange={(value) => setNewTask({ ...newTask, project: value })}
                >
                  <SelectTrigger className="w-full h-12 bg-muted border-border text-foreground">
                    <SelectValue placeholder="Selecione o projeto" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    {projects.map((project) => (
                      <SelectItem key={project} value={project} className="text-foreground">
                        {project}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Title Input */}
                <Input
                  placeholder="Título da task"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="h-12 bg-muted border-border focus:border-primary text-foreground placeholder:text-muted-foreground"
                />

                {/* Description Textarea */}
                <Textarea
                  placeholder="Contexto, combinados, links, observacoes"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="min-h-[100px] bg-muted border-border focus:border-primary text-foreground placeholder:text-muted-foreground resize-none"
                />

                {/* Permanent Notes Textarea */}
                <Textarea
                  placeholder="Observacoes permanentes da task, acordos e pontos de atencao"
                  className="min-h-[100px] bg-muted border-border focus:border-primary text-foreground placeholder:text-muted-foreground resize-none"
                />

                {/* Bottom Row: Status, Priority, Due Date */}
                <div className="flex gap-3">
                  <Select 
                    defaultValue="todo"
                  >
                    <SelectTrigger className="flex-1 h-12 bg-muted border-border text-foreground">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="todo" className="text-foreground">A fazer</SelectItem>
                      <SelectItem value="in_progress" className="text-foreground">Em andamento</SelectItem>
                      <SelectItem value="completed" className="text-foreground">Concluido</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select 
                    value={newTask.priority} 
                    onValueChange={(value) => setNewTask({ ...newTask, priority: value })}
                  >
                    <SelectTrigger className="flex-1 h-12 bg-muted border-border text-foreground">
                      <SelectValue placeholder="Prioridade" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="high" className="text-foreground">Alta</SelectItem>
                      <SelectItem value="medium" className="text-foreground">Media</SelectItem>
                      <SelectItem value="low" className="text-foreground">Baixa</SelectItem>
                    </SelectContent>
                  </Select>

                  <Input
                    type="date"
                    placeholder="dd/mm/aaaa"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className="flex-1 h-12 bg-muted border-border focus:border-primary text-foreground"
                  />
                </div>
              </div>

              {/* Create Button */}
              <Button 
                onClick={handleCreateTask}
                className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-base"
              >
                Criar task
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar tarefas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-background border-border focus:border-primary"
              />
            </div>

            {/* Status Filter */}
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-[160px] bg-background border-border">
                <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="all" className="text-foreground">Todos</SelectItem>
                <SelectItem value="todo" className="text-foreground">A Fazer</SelectItem>
                <SelectItem value="in_progress" className="text-foreground">Em Progresso</SelectItem>
                <SelectItem value="completed" className="text-foreground">Concluído</SelectItem>
              </SelectContent>
            </Select>

            {/* Priority Filter */}
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-full sm:w-[160px] bg-background border-border">
                <Tag className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Prioridade" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="all" className="text-foreground">Todas</SelectItem>
                <SelectItem value="high" className="text-foreground">Alta</SelectItem>
                <SelectItem value="medium" className="text-foreground">Média</SelectItem>
                <SelectItem value="low" className="text-foreground">Baixa</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Task Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-muted">
              <Circle className="w-4 h-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {tasks.filter(t => t.status === "todo").length}
              </p>
              <p className="text-xs text-muted-foreground">A Fazer</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/20">
              <Clock className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {tasks.filter(t => t.status === "in_progress").length}
              </p>
              <p className="text-xs text-muted-foreground">Em Progresso</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/20">
              <CheckCircle2 className="w-4 h-4 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {tasks.filter(t => t.status === "completed").length}
              </p>
              <p className="text-xs text-muted-foreground">Concluídas</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-destructive/20">
              <Calendar className="w-4 h-4 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {tasks.filter(t => t.priority === "high" && t.status !== "completed").length}
              </p>
              <p className="text-xs text-muted-foreground">Alta Prioridade</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <Card className="bg-card border-border">
            <CardContent className="p-12 text-center">
              <div className="w-12 h-12 rounded-full bg-muted mx-auto flex items-center justify-center mb-4">
                <Search className="w-6 h-6 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Nenhuma tarefa encontrada</h3>
              <p className="text-muted-foreground mb-4">
                Tente ajustar seus filtros ou criar uma nova tarefa
              </p>
              <Button 
                onClick={() => setIsDialogOpen(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Plus className="w-4 h-4 mr-2" />
                Criar Tarefa
              </Button>
            </CardContent>
          </Card>
        ) : (
          filteredTasks.map((task) => (
            <Card 
              key={task.id} 
              className={`bg-card border-border hover:border-primary/50 transition-smooth ${
                task.completed ? "opacity-60" : ""
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  {/* Checkbox */}
                  <Checkbox
                    checked={task.completed}
                    onCheckedChange={() => toggleTaskComplete(task.id)}
                    className="mt-1 border-border data-[state=checked]:bg-success data-[state=checked]:border-success"
                  />

                  {/* Timer Control */}
                  <button
                    onClick={() => setActiveTimer(activeTimer === task.id ? null : task.id)}
                    disabled={task.completed}
                    className={`p-2 rounded-lg transition-smooth flex-shrink-0 ${
                      activeTimer === task.id
                        ? "bg-primary text-primary-foreground"
                        : task.completed
                        ? "bg-muted text-muted-foreground cursor-not-allowed"
                        : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
                    }`}
                  >
                    {activeTimer === task.id ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </button>

                  {/* Task Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <h3 className={`font-semibold text-foreground ${task.completed ? "line-through" : ""}`}>
                          {task.title}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {task.description}
                        </p>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-popover border-border">
                          <DropdownMenuItem className="text-foreground hover:bg-muted cursor-pointer">
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-foreground hover:bg-muted cursor-pointer">
                            Duplicar
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-border" />
                          <DropdownMenuItem 
                            onClick={() => deleteTask(task.id)}
                            className="text-destructive hover:bg-destructive/10 cursor-pointer"
                          >
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Meta Info */}
                    <div className="flex flex-wrap items-center gap-3 mt-3">
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <FolderKanban className="w-3.5 h-3.5" />
                        {task.project}
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Clock className="w-3.5 h-3.5" />
                        {task.timeSpent}
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(task.dueDate).toLocaleDateString("pt-BR")}
                      </div>
                    </div>

                    {/* Tags & Status */}
                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      <Badge 
                        variant="outline" 
                        className={priorityConfig[task.priority as keyof typeof priorityConfig].color}
                      >
                        {priorityConfig[task.priority as keyof typeof priorityConfig].label}
                      </Badge>
                      <Badge className={statusConfig[task.status as keyof typeof statusConfig].color}>
                        {statusConfig[task.status as keyof typeof statusConfig].label}
                      </Badge>
                      {task.tags.map((tag) => (
                        <Badge 
                          key={tag} 
                          variant="outline" 
                          className="bg-secondary/20 text-secondary border-secondary/30"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
