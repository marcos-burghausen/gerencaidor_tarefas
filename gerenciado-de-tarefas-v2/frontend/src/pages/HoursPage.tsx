import { useState } from "react";

// Mock data for worked hours
const mockStats = {
  totalTime: "7h 45m",
  totalTimeNote: "Tempo total registrado hoje",
  changePercent: "+12%",
  changeNote: "em relação à semana passada",
  sessions: 3,
  sessionsLabel: "Slots",
  focusPercent: "92%",
  focusLabel: "FOCO",
  collaborators: ["UI", "DV", "RD"],
};

const mockTimelineEntries = [
  {
    id: 1,
    startTime: "09:00",
    taskName: "Arquitetura de Design System",
    project: "Projeto Phoenix",
    status: "Concluído",
    statusColor: "#4edea3",
    duration: "3h 00m",
  },
  {
    id: 2,
    startTime: "12:00",
    taskName: "Almoço e Sincronização de Equipe",
    project: null,
    status: "Não faturável",
    statusColor: "var(--text-muted, #64748b)",
    duration: "1h 00m",
    isBreak: true,
  },
  {
    id: 3,
    startTime: "14:00",
    taskName: "Integração de API e Documentação",
    project: "Infraestrutura Interna",
    status: "Em Revisão",
    statusColor: "#fbbf24",
    duration: "4h 45m",
  },
];

export function HoursPage() {
  const [selectedDate, setSelectedDate] = useState("Hoje");

  return (
    <div className="min-h-full p-6" style={{ backgroundColor: "var(--bg-primary, #0f0f1a)" }}>
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-1">Horas Trabalhadas</h1>
          <p style={{ color: "var(--text-muted, #64748b)" }}>
            Visualize e gerencie seus dados temporais profissionais.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div 
            className="flex rounded-lg p-1"
            style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)" }}
          >
            {["Ontem", "Hoje"].map((date) => (
              <button
                key={date}
                onClick={() => setSelectedDate(date)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  selectedDate === date
                    ? "text-white"
                    : "text-white/50 hover:text-white"
                }`}
                style={selectedDate === date ? { backgroundColor: "#4edea3", color: "#0f0f1a" } : {}}
              >
                {date}
              </button>
            ))}
          </div>
          <button 
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-white/5"
            style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)", color: "#fff" }}
          >
            <span className="material-symbols-outlined text-lg">calendar_today</span>
            24 Out, 2023
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Total Time Card */}
        <div 
          className="p-6 rounded-xl"
          style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)" }}
        >
          <p className="text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted, #64748b)" }}>
            VISÃO GERAL
          </p>
          <div className="flex items-center gap-4">
            <div>
              <p className="text-4xl font-bold text-white mb-1">{mockStats.totalTime}</p>
              <p className="text-sm" style={{ color: "var(--text-muted, #64748b)" }}>{mockStats.totalTimeNote}</p>
            </div>
            <div className="ml-auto opacity-20">
              <span className="material-symbols-outlined text-white" style={{ fontSize: "64px" }}>schedule</span>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-4">
            <span className="material-symbols-outlined text-base" style={{ color: "#4edea3" }}>trending_up</span>
            <span className="text-sm" style={{ color: "#4edea3" }}>{mockStats.changePercent} {mockStats.changeNote}</span>
          </div>
        </div>

        {/* Sessions Card */}
        <div 
          className="p-6 rounded-xl"
          style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)" }}
        >
          <p className="text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted, #64748b)" }}>
            SESSÕES
          </p>
          <p className="text-4xl font-bold text-white mb-4">{mockStats.sessions} {mockStats.sessionsLabel}</p>
          <div className="flex items-center gap-2">
            {mockStats.collaborators.map((collab, idx) => (
              <div
                key={idx}
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                style={{
                  backgroundColor: idx === 0 ? "#4edea3" : idx === 1 ? "#9580ff" : "#f87171",
                  color: "#0f0f1a",
                }}
              >
                {collab}
              </div>
            ))}
          </div>
        </div>

        {/* Focus Card */}
        <div 
          className="p-6 rounded-xl"
          style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)" }}
        >
          <p className="text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted, #64748b)" }}>
            {mockStats.focusLabel}
          </p>
          <p className="text-4xl font-bold text-white mb-4">{mockStats.focusPercent}</p>
          <div 
            className="w-full h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)" }}
          >
            <div
              className="h-full rounded-full"
              style={{ width: mockStats.focusPercent, backgroundColor: "#4edea3" }}
            />
          </div>
        </div>
      </div>

      {/* Timeline Visualization */}
      <div 
        className="p-6 rounded-xl mb-8"
        style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined" style={{ color: "var(--text-muted, #64748b)" }}>calendar_view_day</span>
            <h3 className="text-lg font-bold text-white">Linha do Tempo Diária</h3>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: "#4edea3" }}></div>
              <span className="text-xs" style={{ color: "var(--text-muted, #64748b)" }}>Trabalhado</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: "rgba(78, 222, 163, 0.5)" }}></div>
              <span className="text-xs" style={{ color: "var(--text-muted, #64748b)" }}>Parcial</span>
            </div>
          </div>
        </div>

        {/* Timeline Bar */}
        <div className="relative">
          <div 
            className="h-12 rounded-lg flex overflow-hidden"
            style={{ backgroundColor: "var(--bg-tertiary, #2a2a40)" }}
          >
            {/* Empty space until 9:00 */}
            <div style={{ width: "37.5%" }} />
            {/* Work block 9:00-12:00 */}
            <div className="h-full" style={{ width: "12.5%", backgroundColor: "#4edea3" }} />
            {/* Partial/break 12:00-13:00 */}
            <div className="h-full" style={{ width: "4.2%", backgroundColor: "rgba(78, 222, 163, 0.5)" }} />
            {/* Empty 13:00-14:00 */}
            <div style={{ width: "4.2%" }} />
            {/* Work block 14:00-18:00 */}
            <div className="h-full" style={{ width: "16.7%", backgroundColor: "#4edea3" }} />
          </div>
          <div className="flex justify-between mt-3 text-xs" style={{ color: "var(--text-muted, #64748b)" }}>
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:59</span>
          </div>
        </div>
      </div>

      {/* Timeline Details */}
      <div 
        className="p-6 rounded-xl"
        style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)" }}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-white">Detalhes da Linha do Tempo</h3>
          <button className="flex items-center gap-2 text-sm font-medium" style={{ color: "#4edea3" }}>
            <span className="material-symbols-outlined text-lg">add</span>
            Entrada Manual
          </button>
        </div>

        <div className="space-y-4">
          {mockTimelineEntries.map((entry) => (
            <div
              key={entry.id}
              className={`flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 p-4 rounded-xl transition-colors hover:bg-white/5 ${
                entry.isBreak ? "opacity-70" : ""
              }`}
              style={{ backgroundColor: "var(--bg-primary, #0f0f1a)" }}
            >
              {/* Time Column */}
              <div className="text-left sm:text-center sm:min-w-[80px]">
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted, #64748b)" }}>
                  INÍCIO
                </p>
                <p className="text-2xl font-bold text-white">{entry.startTime}</p>
              </div>

              {/* Divider */}
              <div 
                className="hidden sm:block w-px h-16"
                style={{ backgroundColor: "var(--border-color, #2a2a40)" }}
              />

              {/* Task Info */}
              <div className="flex-1">
                <h4 className={`text-lg font-semibold ${entry.isBreak ? "italic" : ""}`} style={{ color: entry.isBreak ? "var(--text-muted, #64748b)" : "#fff" }}>
                  {entry.taskName}
                </h4>
                <div className="flex flex-wrap items-center gap-3 mt-1">
                  {entry.project && (
                    <span className="flex items-center gap-1 text-sm" style={{ color: "var(--text-muted, #64748b)" }}>
                      <span className="material-symbols-outlined text-sm">folder</span>
                      {entry.project}
                    </span>
                  )}
                  {entry.status && (
                    <span className="flex items-center gap-1 text-sm" style={{ color: entry.statusColor }}>
                      <span className="material-symbols-outlined text-sm">
                        {entry.status === "Concluído" ? "check_circle" : entry.status === "Não faturável" ? "receipt" : "sync"}
                      </span>
                      {entry.status}
                    </span>
                  )}
                </div>
              </div>

              {/* Duration */}
              <div className="sm:text-right">
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted, #64748b)" }}>
                  Duração
                </p>
                <p className="text-xl font-bold" style={{ color: "#4edea3" }}>{entry.duration}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Action Button */}
      <button
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-xl flex items-center justify-center hover:scale-105 transition-transform z-40"
        style={{ backgroundColor: "#60a5fa", color: "#0f0f1a" }}
      >
        <span className="material-symbols-outlined text-2xl">play_arrow</span>
      </button>
    </div>
  );
}
