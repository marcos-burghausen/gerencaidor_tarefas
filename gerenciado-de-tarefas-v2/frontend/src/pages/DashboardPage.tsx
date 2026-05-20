import { useState } from "react";

// Mock data for demonstration
const mockStats = {
  totalTasks: 124,
  totalTasksChange: "+12%",
  toDo: 45,
  inProgress: 12,
  completed: 67,
};

const mockTasks = [
  {
    id: 1,
    title: "Otimizar Consultas ao Banco de Dados para Log de Histórico",
    status: "A Fazer",
    priority: "Alta",
    dueDate: "24 Out, 2023",
    assignees: ["JD", "SM"],
  },
  {
    id: 2,
    title: "Implementar Redux Toolkit para Persistência de Estado",
    status: "Em Andamento",
    priority: "Alta",
    dueDate: "15 Nov, 2023",
    assignees: ["JD"],
    expanded: true,
    subtasks: [
      { id: 1, title: "Configurar estrutura de Slices", completed: true },
      { id: 2, title: "Integrar middleware localStorage", completed: false },
      { id: 3, title: "Testes unitários para lógica de persistência", completed: false },
    ],
    notes: "Necessário garantir que o estado inicial seja hidratado corretamente no bootup do lado do cliente para evitar salto de layout (layout shift). Referência da documentação em https://redux-toolkit.js.org/api/persist.",
    timeTracked: "04:12:08",
    estimatedTime: "12h 00m",
    registeredTime: "04h 12m",
    collaborators: ["Eu", "Sarah"],
  },
];

export function DashboardPage() {
  const [expandedTaskId, setExpandedTaskId] = useState<number | null>(2);
  const [searchQuery, setSearchQuery] = useState("");

  const toggleTask = (taskId: number) => {
    setExpandedTaskId(expandedTaskId === taskId ? null : taskId);
  };

  return (
    <div className="w-full h-full relative p-6 pb-20 md:p-10 overflow-y-auto">
      <div className="hero-glow hero-glow-left pointer-events-none opacity-40 fixed" />
      <div className="hero-glow hero-glow-right pointer-events-none opacity-40 fixed" />

      <div className="max-w-7xl mx-auto relative z-10 w-full">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total de Tarefas */}
          <div className="glass-card p-5 rounded-xl">
            <div className="flex items-start justify-between mb-3">
              <span className="material-symbols-outlined text-white/60" style={{ fontSize: "20px" }}>
                grid_view
              </span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: "rgba(78, 222, 163, 0.1)", color: "#4edea3" }}>
                {mockStats.totalTasksChange}
              </span>
            </div>
            <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
              TOTAL DE TAREFAS
            </p>
            <p className="text-3xl font-bold text-white">{mockStats.totalTasks}</p>
          </div>

          {/* A Fazer */}
          <div className="glass-card p-5 rounded-xl">
            <div className="flex items-start mb-3">
              <span className="material-symbols-outlined text-white/60" style={{ fontSize: "20px" }}>
                assignment
              </span>
            </div>
            <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
              A FAZER
            </p>
            <p className="text-3xl font-bold" style={{ color: "#adc6ff" }}>{mockStats.toDo}</p>
          </div>

          {/* Em Andamento */}
          <div className="glass-card p-5 rounded-xl">
            <div className="flex items-start mb-3">
              <span className="material-symbols-outlined" style={{ fontSize: "20px", color: "#ffd580" }}>
                sync
              </span>
            </div>
            <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
              EM ANDAMENTO
            </p>
            <p className="text-3xl font-bold" style={{ color: "#ffd580" }}>{mockStats.inProgress}</p>
          </div>

          {/* Concluídas */}
          <div className="glass-card p-5 rounded-xl">
            <div className="flex items-start mb-3">
              <span className="material-symbols-outlined" style={{ fontSize: "20px", color: "#4edea3" }}>
                check_circle
              </span>
            </div>
            <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
              CONCLUÍDAS
            </p>
            <p className="text-3xl font-bold" style={{ color: "#4edea3" }}>{mockStats.completed}</p>
          </div>
        </div>

        {/* Search and Filters Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-6">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-white/40" style={{ fontSize: "18px" }}>
              search
            </span>
            <input
              type="text"
              placeholder="Filtro rápido por palavra-chave..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-primary/50 transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            <button className="px-4 py-2.5 rounded-lg text-sm font-medium bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 transition-colors flex items-center gap-2">
              Status
              <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>expand_more</span>
            </button>
            <button className="px-4 py-2.5 rounded-lg text-sm font-medium bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 transition-colors flex items-center gap-2">
              Prioridade
              <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>expand_more</span>
            </button>
            <button className="px-4 py-2.5 rounded-lg text-sm font-medium bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 transition-colors flex items-center gap-2">
              Projeto
              <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>expand_more</span>
            </button>
            <button className="primary-cta font-bold flex items-center gap-2" style={{ padding: "10px 16px" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>add</span>
              Nova Tarefa
            </button>
          </div>
        </div>

        {/* Tasks List */}
        <div className="space-y-4">
          {mockTasks.map((task) => (
            <div key={task.id} className="glass-card rounded-xl overflow-hidden">
              {/* Task Header Row */}
              <div 
                className="flex items-center gap-4 p-5 cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => toggleTask(task.id)}
              >
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded border-2 border-white/20 bg-transparent cursor-pointer"
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-white truncate">{task.title}</h3>
                  <div className="flex items-center gap-3 mt-2">
                    <span 
                      className="px-3 py-1 rounded-full text-xs font-bold"
                      style={{ 
                        backgroundColor: task.status === "Em Andamento" ? "rgba(255, 213, 128, 0.15)" : "rgba(173, 198, 255, 0.15)",
                        color: task.status === "Em Andamento" ? "#ffd580" : "#adc6ff"
                      }}
                    >
                      {task.status}
                    </span>
                    <span 
                      className="px-3 py-1 rounded-full text-xs font-bold"
                      style={{ 
                        backgroundColor: task.priority === "Alta" ? "rgba(255, 180, 171, 0.15)" : "rgba(255, 255, 255, 0.1)",
                        color: task.priority === "Alta" ? "#ffb4ab" : "#ffffff80"
                      }}
                    >
                      Prioridade {task.priority}
                    </span>
                    <span className="flex items-center gap-1 text-sm" style={{ color: "var(--text-muted)" }}>
                      <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>calendar_today</span>
                      {task.dueDate}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {task.assignees.map((assignee, idx) => (
                    <div 
                      key={idx}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{ 
                        backgroundColor: idx === 0 ? "#4edea3" : "#9580ff",
                        color: "#131313",
                        marginLeft: idx > 0 ? "-8px" : "0"
                      }}
                    >
                      {assignee}
                    </div>
                  ))}
                </div>
                <button className="p-2 hover:bg-white/10 rounded transition-colors" style={{ color: "var(--text-muted)" }}>
                  <span className="material-symbols-outlined">more_vert</span>
                </button>
              </div>

              {/* Expanded Task Details */}
              {expandedTaskId === task.id && task.expanded && (
                <div className="border-t border-white/10 p-6" style={{ backgroundColor: "rgba(255, 255, 255, 0.02)" }}>
                  <div className="flex items-center gap-4 mb-6">
                    <span className="material-symbols-outlined" style={{ color: "#ffd580", fontSize: "24px" }}>sync</span>
                    <h2 className="text-xl font-bold text-white flex-1">{task.title}</h2>
                    <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                      <span className="material-symbols-outlined text-white/60">close</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - Details & Subtasks */}
                    <div className="lg:col-span-2 space-y-6">
                      {/* Status Row */}
                      <div className="flex flex-wrap items-center gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>STATUS</p>
                          <span className="px-3 py-1.5 rounded text-sm font-medium" style={{ backgroundColor: "rgba(255, 213, 128, 0.15)", color: "#ffd580" }}>
                            Em Andamento
                          </span>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>PRIORIDADE</p>
                          <select className="bg-white/5 border border-white/10 rounded px-3 py-1.5 text-sm font-medium" style={{ color: "#ffb4ab" }}>
                            <option>Alta</option>
                            <option>Média</option>
                            <option>Baixa</option>
                          </select>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>PRAZO</p>
                          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded text-sm text-white">
                            <span>11/15/2023</span>
                            <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>calendar_today</span>
                          </div>
                        </div>
                      </div>

                      {/* Subtasks */}
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <span className="material-symbols-outlined text-white/60" style={{ fontSize: "18px" }}>checklist</span>
                          <h4 className="text-sm font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>LISTA DE PROGRESSO</h4>
                        </div>
                        <div className="space-y-3">
                          {task.subtasks?.map((subtask) => (
                            <label key={subtask.id} className="flex items-center gap-3 cursor-pointer group">
                              <input 
                                type="checkbox" 
                                checked={subtask.completed}
                                className="w-5 h-5 rounded border-2 border-white/20 bg-transparent cursor-pointer"
                                onChange={() => {}}
                              />
                              <span className={`text-sm ${subtask.completed ? "line-through text-white/40" : "text-white"}`}>
                                {subtask.title}
                              </span>
                            </label>
                          ))}
                          <button className="flex items-center gap-2 text-sm font-medium mt-2" style={{ color: "var(--primary)" }}>
                            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>add</span>
                            Adicionar sub-tarefa
                          </button>
                        </div>
                      </div>

                      {/* Notes */}
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <span className="material-symbols-outlined text-white/60" style={{ fontSize: "18px" }}>description</span>
                          <h4 className="text-sm font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>NOTAS</h4>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                          <p className="text-sm text-white/80 leading-relaxed">{task.notes}</p>
                        </div>
                      </div>
                    </div>

                    {/* Right Column - Time Tracking */}
                    <div className="space-y-6">
                      {/* Active Timer */}
                      <div className="glass-card p-5 rounded-xl text-center" style={{ backgroundColor: "rgba(255, 255, 255, 0.03)" }}>
                        <p className="text-xs uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>RASTREAMENTO ATIVO</p>
                        <p className="text-4xl font-mono font-bold text-white mb-4">{task.timeTracked}</p>
                        <div className="flex gap-2">
                          <button className="flex-1 py-2 rounded-lg font-medium flex items-center justify-center gap-2" style={{ backgroundColor: "rgba(255, 213, 128, 0.15)", color: "#ffd580" }}>
                            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>pause</span>
                            Pausar
                          </button>
                          <button className="flex-1 py-2 rounded-lg font-medium flex items-center justify-center gap-2" style={{ backgroundColor: "rgba(78, 222, 163, 0.15)", color: "#4edea3" }}>
                            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>stop</span>
                            Finalizar
                          </button>
                        </div>
                      </div>

                      {/* Time Analysis */}
                      <div>
                        <p className="text-xs uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>ANÁLISE</p>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm" style={{ color: "var(--text-muted)" }}>Estimado</span>
                            <span className="text-sm font-bold text-white">{task.estimatedTime}</span>
                          </div>
                          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: "35%", backgroundColor: "#4edea3" }}></div>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm" style={{ color: "var(--text-muted)" }}>Registrado</span>
                            <span className="text-sm font-bold text-white">{task.registeredTime}</span>
                          </div>
                        </div>
                      </div>

                      {/* Collaborators */}
                      <div>
                        <p className="text-xs uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>COLABORADORES</p>
                        <div className="flex items-center gap-2">
                          {task.collaborators?.map((collab, idx) => (
                            <div 
                              key={idx}
                              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium"
                              style={{ backgroundColor: "rgba(255, 255, 255, 0.05)", color: "white" }}
                            >
                              <div 
                                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                                style={{ backgroundColor: idx === 0 ? "#4edea3" : "#9580ff", color: "#131313" }}
                              >
                                {collab[0]}
                              </div>
                              {collab}
                            </div>
                          ))}
                          <button className="w-8 h-8 rounded-full flex items-center justify-center border border-dashed border-white/20 hover:border-white/40 transition-colors">
                            <span className="material-symbols-outlined text-white/40" style={{ fontSize: "18px" }}>add</span>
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

        {/* Floating Action Button */}
        <button 
          className="fixed bottom-8 right-8 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform z-50"
          style={{ backgroundColor: "var(--primary)", color: "#131313" }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: "28px" }}>edit</span>
        </button>
      </div>
    </div>
  );
}
