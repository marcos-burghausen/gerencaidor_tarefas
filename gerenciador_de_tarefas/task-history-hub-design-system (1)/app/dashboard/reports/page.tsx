"use client"

import { useState } from "react"
import { 
  Clock, 
  TrendingUp, 
  CheckCircle2, 
  Target,
  Calendar,
  Download,
  ChevronDown,
  BarChart3,
  PieChart,
  Activity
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
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts"

const weeklyData = [
  { day: "Seg", hours: 6.5, tasks: 5 },
  { day: "Ter", hours: 7.2, tasks: 7 },
  { day: "Qua", hours: 5.8, tasks: 4 },
  { day: "Qui", hours: 8.0, tasks: 8 },
  { day: "Sex", hours: 6.0, tasks: 6 },
  { day: "Sáb", hours: 2.5, tasks: 2 },
  { day: "Dom", hours: 0, tasks: 0 },
]

const projectDistribution = [
  { name: "Website Corporativo", value: 35, color: "#3b82f6" },
  { name: "API Backend", value: 25, color: "#8b5cf6" },
  { name: "Design System", value: 20, color: "#10b981" },
  { name: "Documentação", value: 12, color: "#f59e0b" },
  { name: "DevOps", value: 8, color: "#ef4444" },
]

const monthlyTrend = [
  { month: "Jan", hours: 120, productivity: 78 },
  { month: "Fev", hours: 145, productivity: 82 },
  { month: "Mar", hours: 130, productivity: 75 },
  { month: "Abr", hours: 160, productivity: 88 },
  { month: "Mai", hours: 155, productivity: 85 },
  { month: "Jun", hours: 140, productivity: 80 },
]

const stats = [
  {
    title: "Tempo Total",
    value: "36h 45m",
    change: "+12%",
    changeType: "positive",
    icon: Clock,
    description: "Esta semana",
  },
  {
    title: "Tarefas Concluídas",
    value: "32",
    change: "+8",
    changeType: "positive",
    icon: CheckCircle2,
    description: "Esta semana",
  },
  {
    title: "Produtividade",
    value: "85%",
    change: "+5%",
    changeType: "positive",
    icon: TrendingUp,
    description: "Média semanal",
  },
  {
    title: "Pomodoros",
    value: "48",
    change: "+15",
    changeType: "positive",
    icon: Target,
    description: "Sessões completas",
  },
]

const topTasks = [
  { name: "Redesign da página de login", hours: "8h 30m", percentage: 23 },
  { name: "Implementar autenticação JWT", hours: "6h 45m", percentage: 18 },
  { name: "Criar componentes de UI", hours: "5h 20m", percentage: 14 },
  { name: "Configurar CI/CD pipeline", hours: "4h 15m", percentage: 12 },
  { name: "Otimizar consultas do banco", hours: "3h 50m", percentage: 10 },
]

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState("week")

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Relatórios</h1>
          <p className="text-muted-foreground">
            Analise sua produtividade e acompanhe seu progresso
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[180px] bg-card border-border">
              <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              <SelectItem value="today" className="text-foreground">Hoje</SelectItem>
              <SelectItem value="week" className="text-foreground">Esta Semana</SelectItem>
              <SelectItem value="month" className="text-foreground">Este Mês</SelectItem>
              <SelectItem value="year" className="text-foreground">Este Ano</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="border-border text-foreground hover:bg-muted transition-smooth">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="bg-card border-border hover:border-primary/50 transition-smooth">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded-lg bg-primary/20">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-success">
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

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Hours Chart */}
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-foreground flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  Horas por Dia
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Distribuição do tempo trabalhado na semana
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#3a3a3a" />
                  <XAxis 
                    dataKey="day" 
                    stroke="#a1a1aa" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#a1a1aa" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${value}h`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#2a2a2a",
                      border: "1px solid #3a3a3a",
                      borderRadius: "8px",
                      color: "#fafafa",
                    }}
                    formatter={(value: number) => [`${value}h`, "Horas"]}
                  />
                  <Bar 
                    dataKey="hours" 
                    fill="#3b82f6" 
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Project Distribution */}
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-foreground flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-secondary" />
                  Tempo por Projeto
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  Distribuição do tempo entre projetos
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center">
              <div className="w-1/2">
                <ResponsiveContainer width="100%" height={200}>
                  <RechartsPieChart>
                    <Pie
                      data={projectDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {projectDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#2a2a2a",
                        border: "1px solid #3a3a3a",
                        borderRadius: "8px",
                        color: "#fafafa",
                      }}
                      formatter={(value: number) => [`${value}%`, "Porcentagem"]}
                    />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-1/2 space-y-2">
                {projectDistribution.map((project) => (
                  <div key={project.name} className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: project.color }}
                    />
                    <span className="text-sm text-foreground truncate flex-1">{project.name}</span>
                    <span className="text-sm font-medium text-muted-foreground">{project.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trend */}
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Activity className="w-5 h-5 text-success" />
                Tendência Mensal
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Evolução das horas trabalhadas e produtividade
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend}>
                <defs>
                  <linearGradient id="hoursGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="productivityGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#3a3a3a" />
                <XAxis 
                  dataKey="month" 
                  stroke="#a1a1aa" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  yAxisId="left"
                  stroke="#a1a1aa" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}h`}
                />
                <YAxis 
                  yAxisId="right"
                  orientation="right"
                  stroke="#a1a1aa" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#2a2a2a",
                    border: "1px solid #3a3a3a",
                    borderRadius: "8px",
                    color: "#fafafa",
                  }}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="hours"
                  stroke="#3b82f6"
                  fill="url(#hoursGradient)"
                  strokeWidth={2}
                  name="Horas"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="productivity"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: "#10b981", strokeWidth: 2 }}
                  name="Produtividade (%)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Top Tasks */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Tarefas com Mais Tempo</CardTitle>
          <CardDescription className="text-muted-foreground">
            Ranking das tarefas que mais consumiram tempo
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topTasks.map((task, index) => (
              <div key={task.name} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-sm font-semibold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="font-medium text-foreground">{task.name}</span>
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">{task.hours}</span>
                </div>
                <Progress value={task.percentage} className="h-2 bg-muted" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
