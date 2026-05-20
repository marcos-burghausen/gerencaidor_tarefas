import { useState } from "react";

interface Task {
  id: number;
  title: string;
  status: "a_fazer" | "em_andamento" | "concluida";
  priority: "alta" | "media" | "baixa";
  dueDate: string;
  assignees: { name: string; avatar: string; color: string }[];
  subtasks?: { id: number; title: string; completed: boolean }[];
  notes?: string;
  estimatedTime?: string;
  trackedTime?: string;
}

const mockTasks: Task[] = [
  {
    id: 1,
    title: "Otimizar Consultas ao Banco de Dados para Log de Histórico",
    status: "a_fazer",
    priority: "alta",
    dueDate: "24 Out, 2023",
    assignees: [
      { name: "Ana", avatar: "A", color: "#4edea3" },
      { name: "Carlos", avatar: "C", color: "#9580ff" },
    ],
  },
  {
    id: 2,
    title: "Implementar Redux Toolkit para Persistência de Estado",
    status: "em_andamento",
    priority: "alta",
    dueDate: "11/15/2023",
    assignees: [
      { name: "Eu", avatar: "E", color: "#4edea3" },
      { name: "Sarah", avatar: "S", color: "#9580ff" },
    ],
    subtasks: [
      { id: 1, title: "Configurar estrutura de Slices", completed: true },
      { id: 2, title: "Integrar middleware localStorage", completed: false },
      { id: 3, title: "Testes unitários para lógica de persistência", completed: false },
    ],
    notes: "Necessário garantir que o estado inicial seja hidratado corretamente no bootup do lado do cliente para evitar salto de layout (layout shift). Referência da documentação em https://redux-toolkit.js.org/api/persist.",
    estimatedTime: "12h 00m",
    trackedTime: "04h 12m",
  },
  {
    id: 3,
    title: "Refatorar Componentes de UI para Design System",
    status: "em_andamento",
    priority: "media",
    dueDate: "30 Out, 2023",
    assignees: [{ name: "Maria", avatar: "M", color: "#60a5fa" }],
  },
];

const stats = [
  { label: "TOTAL DE TAREFAS", value: "124", icon: "grid_view", change: "+12%", valueColor: "#fff" },
  { label: "A FAZER", value: "45", icon: "assignment", valueColor: "#60a5fa" },
  { label: "EM ANDAMENTO", value: "12", icon: "sync", valueColor: "#fbbf24" },
  { label: "CONCLUÍDAS", value: "67", icon: "check_circle", valueColor: "#4edea3" },
];

export function DashboardPage() {
  const [expandedTask, setExpandedTask] = useState<number | null>(2);
  const [searchQuery, setSearchQuery] = useState("");
  const [timerRunning, setTimerRunning] = useState(true);

  const getStatusBadge = (status: Task["status"]) => {
    const styles: Record<string, { bg: string; text: string; label: string }> = {
      a_fazer: { bg: "rgba(100, 116, 139, 0.3)", text: "#94a3b8", label: "A Fazer" },
      em_andamento: { bg: "rgba(59, 130, 246, 0.2)", text: "#60a5fa", label: "Em Andamento" },
      concluida: { bg: "rgba(78, 222, 163, 0.2)", text: "#4edea3", label: "Concluída" },
    };
    return styles[status];
  };

  const getPriorityBadge = (priority: Task["priority"]) => {
    const styles: Record<string, { bg: string; text: string; label: string }> = {
      alta: { bg: "rgba(239, 68, 68, 0.2)", text: "#f87171", label: "Prioridade Alta" },
      media: { bg: "rgba(251, 191, 36, 0.2)", text: "#fbbf24", label: "Prioridade Média" },
      baixa: { bg: "rgba(34, 197, 94, 0.2)", text: "#4ade80", label: "Prioridade Baixa" },
    };
    return styles[priority];
  };

  return (
    <div className="min-h-full p-6" style={{ backgroundColor: "var(--bg-primary, #0f0f1a)" }}>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="rounded-xl p-5"
            style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)" }}
          >
            <div className="flex items-start justify-between">
              <span 
                className="material-symbols-outlined text-2xl" 
                style={{ color: stat.valueColor === "#fff" ? "var(--text-muted, #64748b)" : stat.valueColor }}
              >
                {stat.icon}
              </span>
              {stat.change && (
                <span className="text-xs font-medium px-2 py-0.5 rounded" style={{ color: "#4edea3", backgroundColor: "rgba(78, 222, 163, 0.1)" }}>
                  {stat.change}
                </span>
              )}
            </div>
            <p className="text-xs mt-3 tracking-wider" style={{ color: "var(--text-muted, #64748b)" }}>
              {stat.label}
            </p>
            <p className="text-4xl font-bold mt-1" style={{ color: stat.valueColor }}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 mb-6">
        <div className="flex-1 relative">
          <span
            className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2"
            style={{ color: "var(--text-muted, #64748b)" }}
          >
            filter_list
          </span>
          <input
            type="text"
            placeholder="Filtro rápido por palavra-chave..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            style={{
              backgroundColor: "var(--bg-secondary, #1a1a2e)",
              border: "1px solid var(--border-color, #2a2a40)",
              color: "#fff",
            }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm hover:bg-white/5 transition-colors"
            style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)", color: "#fff" }}
          >
            Status
            <span className="material-symbols-outlined text-lg">expand_more</span>
          </button>
          <button
            className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm hover:bg-white/5 transition-colors"
            style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)", color: "#fff" }}
          >
            Prioridade
            <span className="material-symbols-outlined text-lg">expand_more</span>
          </button>
          <button
            className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm hover:bg-white/5 transition-colors"
            style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)", color: "#fff" }}
          >
            Projeto
            <span className="material-symbols-outlined text-lg">expand_more</span>
          </button>
          <button
            className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
            style={{ backgroundColor: "#4edea3", color: "#0f0f1a" }}
          >
            <span className="material-symbols-outlined text-lg">add</span>
            Nova Tarefa
          </button>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {mockTasks.map((task) => (
          <div
            key={task.id}
            className="rounded-xl overflow-hidden"
            style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)" }}
          >
            {/* Collapsed View */}
            {expandedTask !== task.id && (
              <div
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => setExpandedTask(task.id)}
              >
                <div className="flex items-center gap-4">
                  <input
                    type="checkbox"
                    className="w-5 h-5 rounded border-2 bg-transparent cursor-pointer"
                    style={{ borderColor: "var(--border-color, #2a2a40)", accentColor: "#4edea3" }}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div>
                    <h3 className="text-lg font-medium" style={{ color: "#fff" }}>
                      {task.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span
                        className="px-2.5 py-1 rounded text-xs font-medium"
                        style={{
                          backgroundColor: getStatusBadge(task.status).bg,
                          color: getStatusBadge(task.status).text,
                        }}
                      >
                        {getStatusBadge(task.status).label}
                      </span>
                      <span
                        className="px-2.5 py-1 rounded text-xs font-medium"
                        style={{
                          backgroundColor: getPriorityBadge(task.priority).bg,
                          color: getPriorityBadge(task.priority).text,
                        }}
                      >
                        {getPriorityBadge(task.priority).label}
                      </span>
                      <span className="flex items-center gap-1 text-xs" style={{ color: "var(--text-muted, #64748b)" }}>
                        <span className="material-symbols-outlined text-sm">calendar_today</span>
                        {task.dueDate}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {task.assignees.map((assignee, idx) => (
                      <div
                        key={idx}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{
                          backgroundColor: assignee.color,
                          color: "#0f0f1a",
                          border: "2px solid var(--bg-secondary, #1a1a2e)",
                        }}
                      >
                        {assignee.avatar}
                      </div>
                    ))}
                  </div>
                  <button className="p-1 hover:bg-white/10 rounded transition-colors" style={{ color: "var(--text-muted, #64748b)" }}>
                    <span className="material-symbols-outlined">more_vert</span>
                  </button>
                </div>
              </div>
            )}

            {/* Expanded View */}
            {expandedTask === task.id && (
              <div className="p-6">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-2xl" style={{ color: "#fbbf24" }}>
                      sync
                    </span>
                    <h2 className="text-xl lg:text-2xl font-semibold" style={{ color: "#fff" }}>
                      {task.title}
                    </h2>
                  </div>
                  <button
                    onClick={() => setExpandedTask(null)}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                    style={{ color: "var(--text-muted, #64748b)" }}
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                {/* Status, Priority, Due Date */}
                <div className="flex flex-wrap items-start gap-4 lg:gap-6 mb-6">
                  <div>
                    <p className="text-xs mb-2 tracking-wider" style={{ color: "var(--text-muted, #64748b)" }}>
                      STATUS
                    </p>
                    <span
                      className="inline-block px-3 py-1.5 rounded text-sm font-medium"
                      style={{ backgroundColor: "#3b82f6", color: "#fff" }}
                    >
                      Em Andamento
                    </span>
                  </div>
                  <div>
                    <p className="text-xs mb-2 tracking-wider" style={{ color: "var(--text-muted, #64748b)" }}>
                      PRIORIDADE
                    </p>
                    <select
                      className="px-3 py-1.5 rounded text-sm font-medium cursor-pointer focus:outline-none"
                      style={{
                        backgroundColor: "var(--bg-tertiary, #2a2a40)",
                        border: "1px solid var(--border-color, #3a3a50)",
                        color: "#f87171",
                      }}
                      defaultValue="alta"
                    >
                      <option value="alta">Alta</option>
                      <option value="media">Média</option>
                      <option value="baixa">Baixa</option>
                    </select>
                  </div>
                  <div>
                    <p className="text-xs mb-2 tracking-wider" style={{ color: "var(--text-muted, #64748b)" }}>
                      PRAZO
                    </p>
                    <div
                      className="flex items-center gap-2 px-3 py-1.5 rounded text-sm"
                      style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)", border: "1px solid var(--border-color, #3a3a50)", color: "#fff" }}
                    >
                      <span>{task.dueDate}</span>
                      <span className="material-symbols-outlined text-lg" style={{ color: "var(--text-muted, #64748b)" }}>calendar_today</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Left Column - Progress List */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="material-symbols-outlined" style={{ color: "var(--text-muted, #64748b)" }}>
                        checklist
                      </span>
                      <h3 className="text-sm font-medium tracking-wider" style={{ color: "var(--text-muted, #64748b)" }}>
                        LISTA DE PROGRESSO
                      </h3>
                    </div>
                    <div className="space-y-3">
                      {task.subtasks?.map((subtask) => (
                        <label
                          key={subtask.id}
                          className="flex items-center gap-3 cursor-pointer group"
                        >
                          <input
                            type="checkbox"
                            checked={subtask.completed}
                            readOnly
                            className="w-5 h-5 rounded cursor-pointer"
                            style={{ accentColor: "#4edea3" }}
                          />
                          <span
                            className={subtask.completed ? "line-through" : ""}
                            style={{ color: subtask.completed ? "var(--text-muted, #64748b)" : "#fff" }}
                          >
                            {subtask.title}
                          </span>
                        </label>
                      ))}
                      <button
                        className="flex items-center gap-2 text-sm font-medium mt-2"
                        style={{ color: "#60a5fa" }}
                      >
                        <span className="material-symbols-outlined text-lg">add</span>
                        Adicionar sub-tarefa
                      </button>
                    </div>

                    {/* Notes */}
                    <div className="mt-6">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="material-symbols-outlined" style={{ color: "var(--text-muted, #64748b)" }}>
                          description
                        </span>
                        <h3 className="text-sm font-medium tracking-wider" style={{ color: "var(--text-muted, #64748b)" }}>
                          NOTAS
                        </h3>
                      </div>
                      <div
                        className="p-4 rounded-lg text-sm leading-relaxed"
                        style={{ backgroundColor: "var(--bg-primary, #0f0f1a)", border: "1px solid var(--border-color, #2a2a40)", color: "#94a3b8" }}
                      >
                        {task.notes}
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Timer */}
                  <div>
                    <h3 className="text-sm font-medium tracking-wider mb-4" style={{ color: "var(--text-muted, #64748b)" }}>
                      RASTREAMENTO ATIVO
                    </h3>
                    <div
                      className="p-6 rounded-xl text-center"
                      style={{ backgroundColor: "var(--bg-primary, #0f0f1a)", border: "1px solid var(--border-color, #2a2a40)" }}
                    >
                      <p className="text-4xl lg:text-5xl font-mono font-bold mb-4" style={{ color: "#4edea3" }}>
                        04:12:08
                      </p>
                      <div className="flex gap-3 justify-center">
                        <button
                          onClick={() => setTimerRunning(!timerRunning)}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
                          style={{
                            backgroundColor: timerRunning ? "rgba(251, 191, 36, 0.15)" : "rgba(78, 222, 163, 0.15)",
                            color: timerRunning ? "#fbbf24" : "#4edea3",
                          }}
                        >
                          <span className="material-symbols-outlined text-lg">
                            {timerRunning ? "pause" : "play_arrow"}
                          </span>
                          {timerRunning ? "Pausar" : "Continuar"}
                        </button>
                        <button
                          className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
                          style={{ backgroundColor: "rgba(149, 128, 255, 0.15)", color: "#a78bfa" }}
                        >
                          <span className="material-symbols-outlined text-lg">stop</span>
                          Finalizar
                        </button>
                      </div>
                    </div>

                    {/* Analysis */}
                    <div className="mt-6">
                      <h3 className="text-sm font-medium tracking-wider mb-3" style={{ color: "var(--text-muted, #64748b)" }}>
                        ANÁLISE
                      </h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span style={{ color: "#94a3b8" }}>Estimado</span>
                          <div className="flex items-center gap-3">
                            <div className="w-20 lg:w-24 h-2 rounded-full overflow-hidden" style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)" }}>
                              <div className="h-full rounded-full" style={{ width: "35%", backgroundColor: "#60a5fa" }} />
                            </div>
                            <span style={{ color: "#fff" }}>{task.estimatedTime}</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span style={{ color: "#94a3b8" }}>Registrado</span>
                          <span style={{ color: "#fff" }}>{task.trackedTime}</span>
                        </div>
                      </div>
                    </div>

                    {/* Collaborators */}
                    <div className="mt-6">
                      <h3 className="text-sm font-medium tracking-wider mb-3" style={{ color: "var(--text-muted, #64748b)" }}>
                        COLABORADORES
                      </h3>
                      <div className="flex flex-wrap items-center gap-2">
                        {task.assignees.map((assignee, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-full"
                            style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)" }}
                          >
                            <div
                              className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                              style={{ backgroundColor: assignee.color, color: "#0f0f1a" }}
                            >
                              {assignee.avatar}
                            </div>
                            <span className="text-sm" style={{ color: "#fff" }}>
                              {assignee.name}
                            </span>
                          </div>
                        ))}
                        <button
                          className="w-8 h-8 rounded-full flex items-center justify-center border border-dashed transition-colors hover:border-white/40"
                          style={{ borderColor: "var(--border-color, #2a2a40)", color: "var(--text-muted, #64748b)" }}
                        >
                          <span className="material-symbols-outlined text-lg">add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* FAB */}
      <button
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full flex items-center justify-center shadow-xl hover:scale-105 transition-transform z-40"
        style={{ backgroundColor: "#60a5fa", color: "#0f0f1a" }}
      >
        <span className="material-symbols-outlined text-2xl">edit</span>
      </button>
    </div>
  );
}
