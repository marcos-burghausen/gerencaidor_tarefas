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

const mockTimelineData = [
  { hour: "00:00", worked: 0, partial: 0 },
  { hour: "06:00", worked: 0, partial: 0 },
  { hour: "09:00", worked: 100, partial: 0 },
  { hour: "10:00", worked: 100, partial: 0 },
  { hour: "11:00", worked: 80, partial: 20 },
  { hour: "12:00", worked: 60, partial: 40 },
  { hour: "13:00", worked: 0, partial: 0 },
  { hour: "14:00", worked: 100, partial: 0 },
  { hour: "15:00", worked: 100, partial: 0 },
  { hour: "16:00", worked: 80, partial: 20 },
  { hour: "17:00", worked: 60, partial: 40 },
  { hour: "18:00", worked: 40, partial: 0 },
  { hour: "23:59", worked: 0, partial: 0 },
];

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
    statusColor: "#ffffff60",
    duration: "1h 00m",
    isBreak: true,
  },
  {
    id: 3,
    startTime: "14:00",
    taskName: "Integração de API e Documentação",
    project: "Infraestrutura Interna",
    status: "Em Revisão",
    statusColor: "#ffd580",
    duration: "4h 45m",
  },
];

export function HoursPage() {
  const [selectedDate, setSelectedDate] = useState("Hoje");

  return (
    <div className="w-full h-full relative p-6 pb-20 md:p-10 overflow-y-auto">
      <div className="hero-glow hero-glow-left pointer-events-none opacity-40 fixed" />
      <div className="hero-glow hero-glow-right pointer-events-none opacity-40 fixed" />

      <div className="max-w-7xl mx-auto relative z-10 w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Horas Trabalhadas</h1>
            <p style={{ color: "var(--text-muted)" }}>
              Visualize e gerencie seus dados temporais profissionais.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex bg-white/5 rounded-lg p-1">
              {["Ontem", "Hoje"].map((date) => (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    selectedDate === date
                      ? "bg-primary text-[#131313]"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  {date}
                </button>
              ))}
            </div>
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 text-white/60 hover:text-white text-sm font-medium transition-colors">
              <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>calendar_today</span>
              24 Out, 2023
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Total Time Card */}
          <div className="glass-card p-6 rounded-xl">
            <p className="text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
              VISÃO GERAL
            </p>
            <div className="flex items-center gap-4">
              <div>
                <p className="text-4xl font-bold text-white mb-1">{mockStats.totalTime}</p>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>{mockStats.totalTimeNote}</p>
              </div>
              <div className="ml-auto">
                <span className="material-symbols-outlined text-white/20" style={{ fontSize: "64px" }}>schedule</span>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <span className="material-symbols-outlined" style={{ fontSize: "16px", color: "#4edea3" }}>trending_up</span>
              <span className="text-sm" style={{ color: "#4edea3" }}>{mockStats.changePercent} {mockStats.changeNote}</span>
            </div>
          </div>

          {/* Sessions Card */}
          <div className="glass-card p-6 rounded-xl">
            <p className="text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
              SESSÕES
            </p>
            <p className="text-4xl font-bold text-white mb-1">{mockStats.sessions} {mockStats.sessionsLabel}</p>
            <div className="flex items-center gap-2 mt-4">
              {mockStats.collaborators.map((collab, idx) => (
                <div
                  key={idx}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{
                    backgroundColor: idx === 0 ? "#4edea3" : idx === 1 ? "#9580ff" : "#ff80bf",
                    color: "#131313",
                  }}
                >
                  {collab}
                </div>
              ))}
            </div>
          </div>

          {/* Focus Card */}
          <div className="glass-card p-6 rounded-xl">
            <p className="text-xs uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>
              {mockStats.focusLabel}
            </p>
            <p className="text-4xl font-bold text-white mb-4">{mockStats.focusPercent}</p>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: mockStats.focusPercent, backgroundColor: "#4edea3" }}
              />
            </div>
          </div>
        </div>

        {/* Timeline Visualization */}
        <div className="glass-card p-6 rounded-xl mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-white/60" style={{ fontSize: "20px" }}>calendar_view_day</span>
              <h3 className="text-lg font-bold text-white">Linha do Tempo Diária</h3>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded" style={{ backgroundColor: "#4edea3" }}></div>
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>Trabalhado</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded" style={{ backgroundColor: "#4edea380" }}></div>
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>Parcial</span>
              </div>
            </div>
          </div>

          {/* Timeline Bar */}
          <div className="relative">
            <div className="flex items-end h-16 gap-0.5">
              {mockTimelineData.map((slot, idx) => (
                <div key={idx} className="flex-1 flex flex-col justify-end">
                  {slot.worked > 0 && (
                    <div
                      className="rounded-t transition-all"
                      style={{
                        height: `${slot.worked * 0.6}%`,
                        backgroundColor: "#4edea3",
                      }}
                    />
                  )}
                  {slot.partial > 0 && (
                    <div
                      className="rounded-t"
                      style={{
                        height: `${slot.partial * 0.6}%`,
                        backgroundColor: "#4edea380",
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>23:59</span>
            </div>
          </div>
        </div>

        {/* Timeline Details */}
        <div className="glass-card p-6 rounded-xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white">Detalhes da Linha do Tempo</h3>
            <button className="flex items-center gap-2 text-sm font-medium" style={{ color: "#4edea3" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>add</span>
              Entrada Manual
            </button>
          </div>

          <div className="space-y-4">
            {mockTimelineEntries.map((entry) => (
              <div
                key={entry.id}
                className={`flex items-center gap-6 p-4 rounded-xl transition-colors ${
                  entry.isBreak ? "bg-white/5" : "hover:bg-white/5"
                }`}
              >
                {/* Time Column */}
                <div className="text-center min-w-[80px]">
                  <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
                    INÍCIO
                  </p>
                  <p className="text-2xl font-bold text-white">{entry.startTime}</p>
                </div>

                {/* Divider */}
                <div className="w-px h-16 bg-white/10"></div>

                {/* Task Info */}
                <div className="flex-1">
                  <h4 className={`text-lg font-semibold ${entry.isBreak ? "text-white/60 italic" : "text-white"}`}>
                    {entry.taskName}
                  </h4>
                  <div className="flex items-center gap-3 mt-1">
                    {entry.project && (
                      <span className="flex items-center gap-1 text-sm" style={{ color: "var(--text-muted)" }}>
                        <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>folder</span>
                        {entry.project}
                      </span>
                    )}
                    {entry.status && (
                      <span className="flex items-center gap-1 text-sm" style={{ color: entry.statusColor }}>
                        <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>
                          {entry.status === "Concluído" ? "check_circle" : entry.status === "Não faturável" ? "receipt" : "sync"}
                        </span>
                        {entry.status}
                      </span>
                    )}
                  </div>
                </div>

                {/* Duration */}
                <div className="text-right">
                  <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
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
          className="fixed bottom-8 right-8 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform z-50"
          style={{ backgroundColor: "#adc6ff", color: "#131313" }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: "28px" }}>play_arrow</span>
        </button>
      </div>
    </div>
  );
}
