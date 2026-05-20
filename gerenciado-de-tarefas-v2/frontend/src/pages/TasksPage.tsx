import { useState } from "react";

// Mock data
const mockTasks = [
  {
    id: 1,
    title: "Revise Architecture Documentation",
    description: "Update the system diagrams for the Q4 release.",
    project: { name: "Core Engine", color: "#4edea3" },
    status: "A Fazer",
    priority: "HIGH",
    dueDate: "Oct 24, 2023",
  },
  {
    id: 2,
    title: "API Integration Tests",
    description: "End-to-end testing for the payment gateway using the new sandbox environment. Need to verify callback endpoints.",
    project: { name: "Fintech Hub", color: "#9580ff" },
    status: "Em andamento",
    priority: "MEDIUM",
    dueDate: "10/28/2023",
    progressEntries: [
      { text: "Concluída configuração inicial do sandbox.", time: "10:45" },
      { text: "Mapeamento de rotas do gateway finalizado.", time: "14:20" },
    ],
    totalTime: "04h 12min",
    timerStart: "26 de out, 09:00",
    timerEnd: "26 de out, 11:30",
    createdAt: "25 de out. de 2023, 10:30",
    updatedAt: "Hoje, 09:15",
  },
  {
    id: 3,
    title: "Refactor UI Components",
    description: "Converting legacy buttons to the new Design System tokens.",
    project: { name: "Design System", color: "#60a5fa" },
    status: "Em andamento",
    priority: "LOW",
    dueDate: "Oct 30, 2023",
    workingNow: true,
    timeTracked: "00:45:12",
  },
];

const stats = {
  tasksCompleted: { value: 24, change: "+12% vs last week", color: "#4edea3" },
  timeTracked: { value: "32h", label: "Sprint total", color: "#60a5fa" },
  overdueTasks: { value: "03", label: "Immediate action", warning: "High priority items are pending", color: "#f87171" },
  teamVelocity: { label: "Team Velocity", desc: "Current sprint performance is above average.", avatars: ["JD", "SM", "RK"] },
};

export function TasksPage() {
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(2);
  const [activeTab, setActiveTab] = useState<"all" | "todo" | "progress" | "done">("all");
  const [timerStatus, setTimerStatus] = useState<"stopped" | "running">("stopped");

  const selectedTask = mockTasks.find((t) => t.id === selectedTaskId);

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case "HIGH":
        return { bg: "rgba(248, 113, 113, 0.15)", text: "#f87171" };
      case "MEDIUM":
        return { bg: "rgba(251, 191, 36, 0.15)", text: "#fbbf24" };
      default:
        return { bg: "rgba(148, 163, 184, 0.15)", text: "#94a3b8" };
    }
  };

  return (
    <div className="min-h-full p-6" style={{ backgroundColor: "var(--bg-primary, #0f0f1a)" }}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-1">Task Overview</h1>
          <p style={{ color: "var(--text-muted, #64748b)" }}>You have 12 tasks remaining for this sprint cycle.</p>
        </div>
        <button 
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium hover:opacity-90 transition-opacity"
          style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)", color: "#fff" }}
        >
          <span className="material-symbols-outlined text-lg">add</span>
          New Task
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 border-b" style={{ borderColor: "var(--border-color, #2a2a40)" }}>
        {[
          { key: "all", label: "All Tasks" },
          { key: "todo", label: "To Do" },
          { key: "progress", label: "In Progress" },
          { key: "done", label: "Done" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab.key
                ? "border-white text-white"
                : "border-transparent text-white/50 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
        <div className="flex-1" />
        <div className="flex items-center gap-2 pb-2">
          <button className="flex items-center gap-2 px-3 py-1.5 rounded text-sm hover:bg-white/5 transition-colors" style={{ color: "var(--text-muted, #64748b)" }}>
            <span className="material-symbols-outlined text-base">sort</span>
            Sort by
          </button>
          <button className="w-8 h-8 rounded flex items-center justify-center hover:bg-white/5 transition-colors" style={{ color: "#fff" }}>
            <span className="material-symbols-outlined text-lg">view_list</span>
          </button>
          <button className="w-8 h-8 rounded flex items-center justify-center hover:bg-white/5 transition-colors" style={{ color: "var(--text-muted, #64748b)" }}>
            <span className="material-symbols-outlined text-lg">grid_view</span>
          </button>
        </div>
      </div>

      {/* Table Header */}
      <div className="hidden lg:grid grid-cols-12 gap-4 px-4 py-3 text-xs uppercase tracking-wider font-medium" style={{ color: "var(--text-muted, #64748b)" }}>
        <div className="col-span-5">TASK DETAILS</div>
        <div className="col-span-2">PROJECT</div>
        <div className="col-span-2">DUE DATE</div>
        <div className="col-span-2">PRIORITY</div>
        <div className="col-span-1">ACTIONS</div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {mockTasks.map((task) => (
          <div key={task.id}>
            {/* Task Row */}
            <div
              className={`rounded-xl p-4 cursor-pointer transition-all ${
                selectedTaskId === task.id ? "ring-1" : "hover:bg-white/5"
              }`}
              style={{ 
                backgroundColor: "var(--bg-secondary, #1a1a2e)", 
                border: "1px solid var(--border-color, #2a2a40)",
                ...(selectedTaskId === task.id && { borderColor: "#9580ff" })
              }}
              onClick={() => setSelectedTaskId(selectedTaskId === task.id ? null : task.id)}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-5 flex items-start gap-3">
                  <input
                    type="checkbox"
                    className="w-5 h-5 rounded border-2 bg-transparent cursor-pointer mt-1 flex-shrink-0"
                    style={{ borderColor: "var(--border-color, #2a2a40)", accentColor: "#4edea3" }}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="min-w-0">
                    <h3 className="font-semibold text-white">{task.title}</h3>
                    <p className="text-sm mt-1 line-clamp-1" style={{ color: "var(--text-muted, #64748b)" }}>
                      {task.description}
                    </p>
                  </div>
                </div>
                <div className="lg:col-span-2">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-bold inline-block"
                    style={{
                      backgroundColor: `${task.project.color}20`,
                      color: task.project.color,
                    }}
                  >
                    {task.project.name}
                  </span>
                </div>
                <div className="lg:col-span-2 flex items-center gap-2 text-sm" style={{ color: "var(--text-muted, #64748b)" }}>
                  <span className="material-symbols-outlined text-base">calendar_today</span>
                  {task.dueDate}
                </div>
                <div className="lg:col-span-2 flex items-center gap-2">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-bold"
                    style={getPriorityStyle(task.priority)}
                  >
                    {task.priority}
                  </span>
                  {task.workingNow && (
                    <span className="text-xs font-mono flex items-center gap-1" style={{ color: "#4edea3" }}>
                      {task.timeTracked}
                      <span className="material-symbols-outlined text-base">pause</span>
                    </span>
                  )}
                </div>
                <div className="lg:col-span-1 flex justify-end">
                  <button
                    className="p-2 hover:bg-white/10 rounded transition-colors"
                    style={{ color: "var(--text-muted, #64748b)" }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="material-symbols-outlined">more_vert</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Expanded Task Details */}
            {selectedTaskId === task.id && selectedTask && (
              <div 
                className="rounded-xl mt-3 p-6" 
                style={{ backgroundColor: "rgba(149, 128, 255, 0.05)", border: "1px solid var(--border-color, #2a2a40)" }}
              >
                {/* Header */}
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-bold"
                    style={{ backgroundColor: `${selectedTask.project.color}20`, color: selectedTask.project.color }}
                  >
                    {selectedTask.project.name}
                  </span>
                  <h2 className="text-lg lg:text-xl font-bold text-white">{selectedTask.title}</h2>
                  <span className="text-sm" style={{ color: "var(--text-muted, #64748b)" }}>STATUS:</span>
                  <span
                    className="px-3 py-1 rounded-full text-xs font-bold"
                    style={{ backgroundColor: "rgba(78, 222, 163, 0.15)", color: "#4edea3" }}
                  >
                    {selectedTask.status}
                  </span>
                  <span
                    className="px-3 py-1 rounded-full text-xs font-bold"
                    style={{ backgroundColor: "rgba(251, 191, 36, 0.15)", color: "#fbbf24" }}
                  >
                    Prioridade: Média
                  </span>
                  <div className="flex-1" />
                  <button className="text-sm font-medium flex items-center gap-1" style={{ color: "#60a5fa" }}>
                    RECOLHER
                    <span className="material-symbols-outlined text-lg">expand_less</span>
                  </button>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                  <div>
                    <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted, #64748b)" }}>
                      TÍTULO
                    </label>
                    <input
                      type="text"
                      defaultValue={selectedTask.title}
                      className="w-full rounded px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)", border: "1px solid var(--border-color, #3a3a50)" }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted, #64748b)" }}>
                      STATUS
                    </label>
                    <select 
                      className="w-full rounded px-3 py-2 text-sm text-white cursor-pointer focus:outline-none"
                      style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)", border: "1px solid var(--border-color, #3a3a50)" }}
                    >
                      <option>Em andamento</option>
                      <option>A Fazer</option>
                      <option>Concluído</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted, #64748b)" }}>
                      PRIORIDADE
                    </label>
                    <select 
                      className="w-full rounded px-3 py-2 text-sm cursor-pointer focus:outline-none"
                      style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)", border: "1px solid var(--border-color, #3a3a50)", color: "#fbbf24" }}
                    >
                      <option>Média</option>
                      <option>Alta</option>
                      <option>Baixa</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted, #64748b)" }}>
                      PRAZO
                    </label>
                    <div 
                      className="flex items-center gap-2 rounded px-3 py-2 text-sm text-white"
                      style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)", border: "1px solid var(--border-color, #3a3a50)" }}
                    >
                      <span>{selectedTask.dueDate}</span>
                      <span className="material-symbols-outlined text-base ml-auto" style={{ color: "var(--text-muted, #64748b)" }}>calendar_today</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted, #64748b)" }}>
                      PROJETO
                    </label>
                    <select 
                      className="w-full rounded px-3 py-2 text-sm text-white cursor-pointer focus:outline-none"
                      style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)", border: "1px solid var(--border-color, #3a3a50)" }}
                    >
                      <option>{selectedTask.project.name}</option>
                      <option>Core Engine</option>
                      <option>Design System</option>
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div className="mb-6">
                  <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted, #64748b)" }}>
                    DESCRIÇÃO
                  </label>
                  <textarea
                    className="w-full rounded px-3 py-3 text-sm text-white resize-none h-20 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)", border: "1px solid var(--border-color, #3a3a50)" }}
                    defaultValue={selectedTask.description}
                  />
                </div>

                {/* Observações */}
                <div className="mb-6">
                  <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted, #64748b)" }}>
                    OBSERVAÇÕES PERMANENTES
                  </label>
                  <textarea
                    className="w-full rounded px-3 py-3 text-sm resize-none h-16 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)", border: "1px solid var(--border-color, #3a3a50)", color: "var(--text-muted, #64748b)" }}
                    placeholder="Observações permanentes da task..."
                  />
                </div>

                {/* Meta Info & Save Button */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8 text-xs" style={{ color: "var(--text-muted, #64748b)" }}>
                  <div className="flex flex-wrap items-center gap-4 lg:gap-6">
                    <span>Criada: {selectedTask.createdAt}</span>
                    <span>Atualizada: {selectedTask.updatedAt}</span>
                    <span>Total: {selectedTask.totalTime}</span>
                  </div>
                  <button 
                    className="px-4 py-2 rounded-lg font-medium text-sm hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: "#4edea3", color: "#0f0f1a" }}
                  >
                    Salvar alterações
                  </button>
                </div>

                {/* Progress & Time Sections */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Progress Section */}
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">Progresso</h3>
                    <p className="text-sm mb-4" style={{ color: "var(--text-muted, #64748b)" }}>
                      Entradas rápidas do que avançou
                    </p>
                    <div className="space-y-3 mb-4">
                      {selectedTask.progressEntries?.map((entry, idx) => (
                        <div 
                          key={idx} 
                          className="flex items-start justify-between py-2"
                          style={{ borderBottom: "1px solid var(--border-color, #2a2a40)" }}
                        >
                          <span className="text-sm" style={{ color: "rgba(255,255,255,0.8)" }}>{entry.text}</span>
                          <span className="text-xs font-mono flex-shrink-0 ml-4" style={{ color: "var(--text-muted, #64748b)" }}>
                            {entry.time}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Ex.: endpoint finalizado, alinhamento..."
                        className="flex-1 rounded px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                        style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)", border: "1px solid var(--border-color, #3a3a50)" }}
                      />
                      <button
                        className="px-4 py-2 rounded-lg font-medium text-sm hover:opacity-90 transition-opacity whitespace-nowrap"
                        style={{ backgroundColor: "#4edea3", color: "#0f0f1a" }}
                      >
                        Registrar progresso
                      </button>
                    </div>
                  </div>

                  {/* Time Section */}
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">Tempo</h3>
                    <p className="text-sm mb-4" style={{ color: "var(--text-muted, #64748b)" }}>
                      Use timer ou lançamento manual
                    </p>
                    <div
                      className="p-4 rounded-xl mb-4"
                      style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)", border: "1px solid var(--border-color, #3a3a50)" }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="text-xs uppercase tracking-wider" style={{ color: "var(--text-muted, #64748b)" }}>
                          TOTAL ACUMULADO
                        </span>
                        <div className="text-right">
                          <span className="text-xs" style={{ color: "var(--text-muted, #64748b)" }}>Status do timer</span>
                          <br />
                          <span className="text-xs font-bold" style={{ color: timerStatus === "stopped" ? "#f87171" : "#4edea3" }}>
                            {timerStatus === "stopped" ? "PARADO" : "RODANDO"}
                          </span>
                        </div>
                      </div>
                      <p className="text-3xl font-bold text-white mb-4">{selectedTask.totalTime}</p>
                      <div className="flex gap-2 mb-4">
                        <button
                          onClick={() => setTimerStatus(timerStatus === "stopped" ? "running" : "stopped")}
                          className="flex-1 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
                          style={{ backgroundColor: "rgba(78, 222, 163, 0.15)", color: "#4edea3" }}
                        >
                          <span className="material-symbols-outlined text-lg">
                            {timerStatus === "stopped" ? "play_arrow" : "pause"}
                          </span>
                          {timerStatus === "stopped" ? "Iniciar timer" : "Pausar timer"}
                        </button>
                        <button
                          className="flex-1 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
                          style={{ backgroundColor: "rgba(248, 113, 113, 0.15)", color: "#f87171" }}
                        >
                          <span className="material-symbols-outlined text-lg">stop</span>
                          Parar timer
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div 
                          className="rounded p-2.5 text-sm"
                          style={{ backgroundColor: "var(--bg-primary, #0f0f1a)" }}
                        >
                          <span className="text-xs" style={{ color: "var(--text-muted, #64748b)" }}>INÍCIO</span>
                          <p className="text-white">{selectedTask.timerStart}</p>
                        </div>
                        <div 
                          className="rounded p-2.5 text-sm"
                          style={{ backgroundColor: "var(--bg-primary, #0f0f1a)" }}
                        >
                          <span className="text-xs" style={{ color: "var(--text-muted, #64748b)" }}>FIM</span>
                          <p className="text-white">{selectedTask.timerEnd}</p>
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Contexto opcional do tempo registrado"
                        className="w-full rounded px-3 py-2 text-sm mb-3 focus:outline-none"
                        style={{ backgroundColor: "var(--bg-primary, #0f0f1a)", border: "1px solid var(--border-color, #3a3a50)", color: "var(--text-muted, #64748b)" }}
                      />
                      <button
                        className="w-full py-2.5 rounded-lg font-medium text-sm transition-colors"
                        style={{ backgroundColor: "var(--bg-primary, #0f0f1a)", color: "#fff", border: "1px solid var(--border-color, #3a3a50)" }}
                      >
                        Registrar tempo manual
                      </button>
                    </div>
                  </div>
                </div>

                {/* Note Input */}
                <div className="mt-6 flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Adicionar nota de contexto ou combinados"
                    className="flex-1 rounded px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                    style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)", border: "1px solid var(--border-color, #3a3a50)", color: "var(--text-muted, #64748b)" }}
                  />
                  <button
                    className="px-4 py-2.5 rounded-lg font-medium text-sm hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: "#4edea3", color: "#0f0f1a" }}
                  >
                    Registrar nota
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        {/* Tasks Completed */}
        <div 
          className="rounded-xl p-5"
          style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)" }}
        >
          <p className="text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted, #64748b)" }}>
            TASKS COMPLETED
          </p>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-bold" style={{ color: "#fff" }}>{stats.tasksCompleted.value}</span>
            <span className="text-xs mb-1.5" style={{ color: "#4edea3" }}>{stats.tasksCompleted.change}</span>
          </div>
          <div className="mt-3 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)" }}>
            <div className="h-full rounded-full" style={{ width: "60%", backgroundColor: "#4edea3" }} />
          </div>
        </div>

        {/* Time Tracked */}
        <div 
          className="rounded-xl p-5"
          style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)" }}
        >
          <p className="text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted, #64748b)" }}>
            TIME TRACKED
          </p>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-bold" style={{ color: "#fff" }}>{stats.timeTracked.value}</span>
            <span className="text-xs mb-1.5" style={{ color: "var(--text-muted, #64748b)" }}>{stats.timeTracked.label}</span>
          </div>
          <div className="flex gap-1 mt-3">
            {[...Array(5)].map((_, i) => (
              <div 
                key={i} 
                className="h-1.5 flex-1 rounded-full"
                style={{ backgroundColor: i < 3 ? "#60a5fa" : "var(--bg-tertiary, #2a2a40)" }}
              />
            ))}
          </div>
        </div>

        {/* Overdue Tasks */}
        <div 
          className="rounded-xl p-5"
          style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)" }}
        >
          <p className="text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted, #64748b)" }}>
            OVERDUE TASKS
          </p>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-bold" style={{ color: "#f87171" }}>{stats.overdueTasks.value}</span>
            <span className="text-xs mb-1.5" style={{ color: "#f87171" }}>{stats.overdueTasks.label}</span>
          </div>
          <div className="flex items-center gap-1 mt-3 text-xs" style={{ color: "#fbbf24" }}>
            <span className="material-symbols-outlined text-sm">warning</span>
            {stats.overdueTasks.warning}
          </div>
        </div>

        {/* Team Velocity */}
        <div 
          className="rounded-xl p-5"
          style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)" }}
        >
          <p className="text-lg font-bold text-white mb-1">{stats.teamVelocity.label}</p>
          <p className="text-sm mb-3" style={{ color: "var(--text-muted, #64748b)" }}>
            {stats.teamVelocity.desc}
          </p>
          <div className="flex items-center gap-1">
            {stats.teamVelocity.avatars.map((avatar, idx) => (
              <div
                key={idx}
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                style={{
                  backgroundColor: idx === 0 ? "#4edea3" : idx === 1 ? "#9580ff" : "#f87171",
                  color: "#0f0f1a",
                  marginLeft: idx > 0 ? "-6px" : "0",
                  border: "2px solid var(--bg-secondary, #1a1a2e)",
                }}
              >
                {avatar}
              </div>
            ))}
            <span className="text-xs ml-2" style={{ color: "var(--text-muted, #64748b)" }}>+8</span>
          </div>
        </div>
      </div>

      {/* FAB */}
      <button
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full flex items-center justify-center shadow-xl hover:scale-105 transition-transform z-40"
        style={{ backgroundColor: "#60a5fa", color: "#0f0f1a" }}
      >
        <span className="material-symbols-outlined text-2xl">add</span>
      </button>
    </div>
  );
}
