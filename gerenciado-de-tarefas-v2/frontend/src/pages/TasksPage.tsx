import { useState } from "react";

// Mock data
const mockTasks = [
  {
    id: 1,
    title: "Revise Architecture Documentation",
    description: "Update the system diagrams for the Q4 release.",
    project: "Core Engine",
    status: "A Fazer",
    priority: "Alta",
    dueDate: "Oct 24, 2023",
  },
  {
    id: 2,
    title: "API Integration Tests",
    description: "End-to-end testing for the payment gateway using the new sandbox environment. Need to verify callback endpoints.",
    project: "Fintech Hub",
    status: "Em andamento",
    priority: "Média",
    dueDate: "Oct 28, 2023",
    selected: true,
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
    project: "Design System",
    status: "Em andamento",
    priority: "Baixa",
    dueDate: "Oct 30, 2023",
    workingNow: true,
    timeTracked: "00:45:12",
  },
];

const mockStats = {
  tasksCompleted: 24,
  tasksCompletedChange: "+12% vs last week",
  timeTracked: "32h",
  timeTrackedLabel: "Sprint total",
  overdueTasks: 3,
  overdueLabel: "High priority items are pending",
  teamVelocity: "Current sprint performance is above average.",
  teamMembers: ["JD", "SM", "RK"],
};

export function TasksPage() {
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(2);
  const [activeTab, setActiveTab] = useState<"all" | "todo" | "progress" | "done">("all");

  const selectedTask = mockTasks.find((t) => t.id === selectedTaskId);

  return (
    <div className="w-full h-full relative p-6 pb-20 md:p-10 overflow-y-auto">
      <div className="hero-glow hero-glow-left pointer-events-none opacity-40 fixed" />
      <div className="hero-glow hero-glow-right pointer-events-none opacity-40 fixed" />

      <div className="max-w-7xl mx-auto relative z-10 w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Task Overview</h1>
            <p style={{ color: "var(--text-muted)" }}>You have 12 tasks remaining for this sprint cycle.</p>
          </div>
          <button className="primary-cta font-bold flex items-center gap-2" style={{ padding: "10px 20px" }}>
            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>add</span>
            New Task
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mb-6 border-b border-white/10">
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
                  ? "border-primary text-primary"
                  : "border-transparent text-white/60 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
          <div className="flex-1" />
          <div className="flex items-center gap-2 pb-2">
            <button className="px-3 py-1.5 rounded text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors">
              <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>sort</span>
              Sort by
            </button>
            <button className="w-8 h-8 rounded flex items-center justify-center text-white/60 hover:text-white hover:bg-white/5 transition-colors">
              <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>view_list</span>
            </button>
            <button className="w-8 h-8 rounded flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 transition-colors">
              <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>grid_view</span>
            </button>
          </div>
        </div>

        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 px-4 py-3 text-xs uppercase tracking-wider font-bold" style={{ color: "var(--text-muted)" }}>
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
                className={`glass-card rounded-xl p-4 cursor-pointer transition-all ${
                  selectedTaskId === task.id ? "ring-1 ring-primary/50" : "hover:bg-white/5"
                }`}
                onClick={() => setSelectedTaskId(selectedTaskId === task.id ? null : task.id)}
              >
                <div className="grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-5 flex items-start gap-3">
                    <input
                      type="checkbox"
                      className="w-5 h-5 rounded border-2 border-white/20 bg-transparent cursor-pointer mt-1"
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div>
                      <h3 className="font-semibold text-white">{task.title}</h3>
                      <p className="text-sm mt-1 line-clamp-1" style={{ color: "var(--text-muted)" }}>
                        {task.description}
                      </p>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-bold"
                      style={{
                        backgroundColor:
                          task.project === "Core Engine"
                            ? "rgba(78, 222, 163, 0.15)"
                            : task.project === "Fintech Hub"
                            ? "rgba(149, 128, 255, 0.15)"
                            : "rgba(173, 198, 255, 0.15)",
                        color:
                          task.project === "Core Engine"
                            ? "#4edea3"
                            : task.project === "Fintech Hub"
                            ? "#9580ff"
                            : "#adc6ff",
                      }}
                    >
                      {task.project}
                    </span>
                  </div>
                  <div className="col-span-2 flex items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
                    <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>
                      calendar_today
                    </span>
                    {task.dueDate}
                  </div>
                  <div className="col-span-2">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-bold"
                      style={{
                        backgroundColor:
                          task.priority === "Alta"
                            ? "rgba(255, 180, 171, 0.15)"
                            : task.priority === "Média"
                            ? "rgba(255, 213, 128, 0.15)"
                            : "rgba(255, 255, 255, 0.1)",
                        color:
                          task.priority === "Alta"
                            ? "#ffb4ab"
                            : task.priority === "Média"
                            ? "#ffd580"
                            : "#ffffff80",
                      }}
                    >
                      {task.priority === "Alta" ? "HIGH" : task.priority === "Média" ? "MEDIUM" : "LOW"}
                    </span>
                    {task.workingNow && (
                      <span className="ml-2 text-xs font-mono" style={{ color: "#4edea3" }}>
                        {task.timeTracked}
                      </span>
                    )}
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <button
                      className="p-2 hover:bg-white/10 rounded transition-colors"
                      style={{ color: "var(--text-muted)" }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="material-symbols-outlined">more_vert</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Expanded Task Details */}
              {selectedTaskId === task.id && selectedTask && (
                <div className="glass-card rounded-xl mt-3 p-6" style={{ backgroundColor: "rgba(149, 128, 255, 0.05)" }}>
                  {/* Header */}
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-bold"
                        style={{ backgroundColor: "rgba(149, 128, 255, 0.15)", color: "#9580ff" }}
                      >
                        {selectedTask.project}
                      </span>
                      <h2 className="text-xl font-bold text-white">{selectedTask.title}</h2>
                      <span className="text-sm" style={{ color: "var(--text-muted)" }}>
                        STATUS:
                      </span>
                      <span
                        className="px-3 py-1 rounded-full text-xs font-bold"
                        style={{ backgroundColor: "rgba(78, 222, 163, 0.15)", color: "#4edea3" }}
                      >
                        {selectedTask.status}
                      </span>
                      <span
                        className="px-3 py-1 rounded-full text-xs font-bold"
                        style={{ backgroundColor: "rgba(255, 213, 128, 0.15)", color: "#ffd580" }}
                      >
                        Prioridade: {selectedTask.priority}
                      </span>
                    </div>
                    <button className="text-sm font-medium flex items-center gap-1" style={{ color: "var(--primary)" }}>
                      RECOLHER
                      <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>
                        expand_less
                      </span>
                    </button>
                  </div>

                  {/* Form Fields */}
                  <div className="grid grid-cols-5 gap-4 mb-6">
                    <div>
                      <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                        TÍTULO
                      </label>
                      <input
                        type="text"
                        defaultValue={selectedTask.title}
                        className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                        STATUS
                      </label>
                      <select className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white">
                        <option>{selectedTask.status}</option>
                        <option>A Fazer</option>
                        <option>Concluído</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                        PRIORIDADE
                      </label>
                      <select className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white">
                        <option>{selectedTask.priority}</option>
                        <option>Alta</option>
                        <option>Baixa</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                        PRAZO
                      </label>
                      <input
                        type="text"
                        defaultValue="10/28/2023"
                        className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                        PROJETO
                      </label>
                      <select className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white">
                        <option>{selectedTask.project}</option>
                        <option>Core Engine</option>
                        <option>Design System</option>
                      </select>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="mb-6">
                    <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                      DESCRIÇÃO
                    </label>
                    <textarea
                      className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white resize-none h-20"
                      defaultValue={selectedTask.description}
                    />
                  </div>

                  {/* Observações */}
                  <div className="mb-6">
                    <label className="block text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
                      OBSERVAÇÕES PERMANENTES
                    </label>
                    <textarea
                      className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white/50 resize-none h-16"
                      placeholder="Observações permanentes da task..."
                    />
                  </div>

                  {/* Meta Info & Save Button */}
                  <div className="flex items-center justify-between mb-8 text-xs" style={{ color: "var(--text-muted)" }}>
                    <div className="flex items-center gap-6">
                      <span>Criada: {selectedTask.createdAt}</span>
                      <span>Atualizada: {selectedTask.updatedAt}</span>
                      <span>Total: {selectedTask.totalTime}</span>
                    </div>
                    <button className="px-4 py-2 rounded-lg font-medium text-sm" style={{ backgroundColor: "#4edea3", color: "#131313" }}>
                      Salvar alterações
                    </button>
                  </div>

                  {/* Progress & Time Sections */}
                  <div className="grid grid-cols-2 gap-8">
                    {/* Progress Section */}
                    <div>
                      <h3 className="text-lg font-bold text-white mb-2">Progresso</h3>
                      <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>
                        Entradas rápidas do que avançou
                      </p>
                      <div className="space-y-3 mb-4">
                        {selectedTask.progressEntries?.map((entry, idx) => (
                          <div key={idx} className="flex items-start justify-between py-2 border-b border-white/5">
                            <span className="text-sm text-white/80">{entry.text}</span>
                            <span className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
                              {entry.time}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Ex.: endpoint finalizado, alinhamento..."
                          className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white placeholder:text-white/30"
                        />
                        <button
                          className="px-4 py-2 rounded-lg font-medium text-sm"
                          style={{ backgroundColor: "#4edea3", color: "#131313" }}
                        >
                          Registrar progresso
                        </button>
                      </div>
                    </div>

                    {/* Time Section */}
                    <div>
                      <h3 className="text-lg font-bold text-white mb-2">Tempo</h3>
                      <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>
                        Use timer ou lançamento manual
                      </p>
                      <div
                        className="glass-card p-4 rounded-xl mb-4"
                        style={{ backgroundColor: "rgba(255, 255, 255, 0.03)" }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                            TOTAL ACUMULADO
                          </span>
                          <div className="text-right">
                            <span className="text-xs uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                              Status do timer
                            </span>
                            <br />
                            <span className="text-xs font-bold" style={{ color: "#ffb4ab" }}>
                              PARADO
                            </span>
                          </div>
                        </div>
                        <p className="text-3xl font-bold text-white mb-4">{selectedTask.totalTime}</p>
                        <div className="flex gap-2 mb-4">
                          <button
                            className="flex-1 py-2 rounded-lg font-medium flex items-center justify-center gap-2"
                            style={{ backgroundColor: "rgba(78, 222, 163, 0.15)", color: "#4edea3" }}
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>
                              play_arrow
                            </span>
                            Iniciar timer
                          </button>
                          <button
                            className="flex-1 py-2 rounded-lg font-medium flex items-center justify-center gap-2"
                            style={{ backgroundColor: "rgba(255, 180, 171, 0.15)", color: "#ffb4ab" }}
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>
                              stop
                            </span>
                            Parar timer
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div className="bg-white/5 rounded px-3 py-2">
                            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                              INÍCIO
                            </span>
                            <p className="text-sm text-white">{selectedTask.timerStart}</p>
                          </div>
                          <div className="bg-white/5 rounded px-3 py-2">
                            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                              FIM
                            </span>
                            <p className="text-sm text-white">{selectedTask.timerEnd}</p>
                          </div>
                        </div>
                        <input
                          type="text"
                          placeholder="Contexto opcional do tempo registrado"
                          className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white placeholder:text-white/30 mb-3"
                        />
                        <button
                          className="w-full py-2 rounded-lg font-medium text-sm"
                          style={{ backgroundColor: "rgba(173, 198, 255, 0.15)", color: "#adc6ff" }}
                        >
                          Registrar tempo manual
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Add Note Section */}
                  <div className="flex items-center gap-2 mt-6 pt-6 border-t border-white/10">
                    <input
                      type="text"
                      placeholder="Adicionar nota de contexto ou combinados"
                      className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white placeholder:text-white/30"
                    />
                    <button
                      className="px-4 py-2 rounded-lg font-medium text-sm"
                      style={{ backgroundColor: "#4edea3", color: "#131313" }}
                    >
                      Registrar nota
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          <div className="glass-card p-5 rounded-xl">
            <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
              TASKS COMPLETED
            </p>
            <div className="flex items-end gap-2">
              <p className="text-4xl font-bold text-white">{mockStats.tasksCompleted}</p>
              <span className="text-sm mb-1" style={{ color: "#4edea3" }}>
                {mockStats.tasksCompletedChange}
              </span>
            </div>
            <div className="w-full h-1 bg-white/10 rounded-full mt-3 overflow-hidden">
              <div className="h-full rounded-full" style={{ width: "60%", backgroundColor: "#4edea3" }}></div>
            </div>
          </div>

          <div className="glass-card p-5 rounded-xl">
            <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
              TIME TRACKED
            </p>
            <div className="flex items-end gap-2">
              <p className="text-4xl font-bold text-white">{mockStats.timeTracked}</p>
              <span className="text-sm mb-1" style={{ color: "var(--text-muted)" }}>
                {mockStats.timeTrackedLabel}
              </span>
            </div>
            <div className="flex gap-1 mt-3">
              <div className="h-1 rounded-full flex-1" style={{ backgroundColor: "#4edea3" }}></div>
              <div className="h-1 rounded-full flex-1" style={{ backgroundColor: "#9580ff" }}></div>
              <div className="h-1 rounded-full flex-1" style={{ backgroundColor: "#adc6ff" }}></div>
            </div>
          </div>

          <div className="glass-card p-5 rounded-xl">
            <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
              OVERDUE TASKS
            </p>
            <div className="flex items-end gap-2">
              <p className="text-4xl font-bold" style={{ color: "#ffb4ab" }}>
                0{mockStats.overdueTasks}
              </p>
              <span className="text-sm mb-1" style={{ color: "#ffb4ab" }}>
                Immediate action
              </span>
            </div>
            <div className="flex items-center gap-2 mt-3 text-xs" style={{ color: "#ffb4ab" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>
                warning
              </span>
              {mockStats.overdueLabel}
            </div>
          </div>

          <div className="glass-card p-5 rounded-xl">
            <p className="text-lg font-bold text-white mb-2">Team Velocity</p>
            <p className="text-sm mb-3" style={{ color: "var(--text-muted)" }}>
              {mockStats.teamVelocity}
            </p>
            <div className="flex items-center">
              {mockStats.teamMembers.map((member, idx) => (
                <div
                  key={idx}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 border-background"
                  style={{
                    backgroundColor: idx === 0 ? "#4edea3" : idx === 1 ? "#9580ff" : "#ff80bf",
                    color: "#131313",
                    marginLeft: idx > 0 ? "-8px" : "0",
                  }}
                >
                  {member}
                </div>
              ))}
              <span className="text-xs ml-2" style={{ color: "var(--text-muted)" }}>
                +8
              </span>
            </div>
          </div>
        </div>

        {/* Floating Action Button */}
        <button
          className="fixed bottom-8 right-8 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform z-50"
          style={{ backgroundColor: "#adc6ff", color: "#131313" }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: "28px" }}>
            add
          </span>
        </button>
      </div>
    </div>
  );
}
