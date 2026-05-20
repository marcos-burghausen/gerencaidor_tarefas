import { useState } from "react";

// Mock data for heatmap (30 days x 7 columns = weeks)
const mockHeatmapData = Array.from({ length: 30 }, () => 
  Array.from({ length: 7 }, () => Math.random())
);

// Mock focus quality data
const mockFocusData = [
  { label: "Deep Work", percent: 45, color: "#4edea3" },
  { label: "Shallow Tasks", percent: 30, color: "#9580ff" },
  { label: "Meetings", percent: 15, color: "#ffd580" },
  { label: "Breaks", percent: 10, color: "#ffffff40" },
];

export function ReportsPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const getHeatmapColor = (value: number) => {
    if (value < 0.2) return "rgba(78, 222, 163, 0.1)";
    if (value < 0.4) return "rgba(78, 222, 163, 0.25)";
    if (value < 0.6) return "rgba(78, 222, 163, 0.5)";
    if (value < 0.8) return "rgba(78, 222, 163, 0.75)";
    return "#4edea3";
  };

  return (
    <div className="w-full h-full relative p-6 pb-20 md:p-10 overflow-y-auto">
      <div className="hero-glow hero-glow-left pointer-events-none opacity-40 fixed" />
      <div className="hero-glow hero-glow-right pointer-events-none opacity-40 fixed" />

      <div className="max-w-7xl mx-auto relative z-10 w-full">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Analytics & Insights de IA</h1>
          <p style={{ color: "var(--text-muted)" }}>
            Visão profunda da sua performance e previsões automáticas de entrega.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-lg mb-8">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-white/40" style={{ fontSize: "20px" }}>
            search
          </span>
          <input
            type="text"
            placeholder="Pesquisar insights..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-primary/50 transition-all"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Heatmap - Takes 2 columns */}
          <div className="lg:col-span-2 glass-card p-6 rounded-xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Mapa de Calor de Produtividade</h3>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  Atividade horária nos últimos 30 dias
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>Baixa</span>
                <div className="flex gap-0.5">
                  {[0.1, 0.3, 0.5, 0.7, 1].map((val, idx) => (
                    <div
                      key={idx}
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: getHeatmapColor(val) }}
                    />
                  ))}
                </div>
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>Alta</span>
              </div>
            </div>

            {/* Heatmap Grid */}
            <div className="overflow-x-auto">
              <div className="flex flex-col gap-1 min-w-[500px]">
                {mockHeatmapData.map((week, weekIdx) => (
                  <div key={weekIdx} className="flex gap-1">
                    {week.map((day, dayIdx) => (
                      <div
                        key={dayIdx}
                        className="w-4 h-4 rounded flex-shrink-0 cursor-pointer hover:ring-2 hover:ring-white/30 transition-all"
                        style={{ backgroundColor: getHeatmapColor(day) }}
                        title={`Atividade: ${Math.round(day * 100)}%`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Focus Quality - Takes 1 column */}
          <div className="glass-card p-6 rounded-xl">
            <h3 className="text-lg font-bold text-white mb-2">Qualidade de Foco</h3>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
              Análise de Profundidade do Trabalho
            </p>

            <div className="space-y-4">
              {mockFocusData.map((item, idx) => (
                <div key={idx}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-white">{item.label}</span>
                    <span className="text-sm font-bold" style={{ color: item.color }}>
                      {item.percent}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-white/10">
              <div>
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
                  Média Diária
                </p>
                <p className="text-2xl font-bold text-white">6.5h</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
                  Pico de Foco
                </p>
                <p className="text-2xl font-bold" style={{ color: "#4edea3" }}>10:00</p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Insights Section */}
        <div className="mt-8">
          <h3 className="text-xl font-bold text-white mb-4">Insights da IA</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Insight Card 1 */}
            <div className="glass-card p-6 rounded-xl border-l-4" style={{ borderLeftColor: "#4edea3" }}>
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: "rgba(78, 222, 163, 0.15)" }}>
                  <span className="material-symbols-outlined" style={{ color: "#4edea3", fontSize: "20px" }}>trending_up</span>
                </div>
                <div>
                  <h4 className="font-bold text-white">Produtividade em Alta</h4>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>Baseado em 30 dias</p>
                </div>
              </div>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Sua produtividade aumentou 23% este mês. As manhãs entre 9h e 11h são seus horários mais produtivos.
              </p>
            </div>

            {/* Insight Card 2 */}
            <div className="glass-card p-6 rounded-xl border-l-4" style={{ borderLeftColor: "#ffd580" }}>
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: "rgba(255, 213, 128, 0.15)" }}>
                  <span className="material-symbols-outlined" style={{ color: "#ffd580", fontSize: "20px" }}>psychology</span>
                </div>
                <div>
                  <h4 className="font-bold text-white">Sugestão de Foco</h4>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>Recomendação</p>
                </div>
              </div>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Considere reduzir reuniões às sextas-feiras. Seus dados mostram maior deep work quando você tem blocos de 2h+ sem interrupções.
              </p>
            </div>

            {/* Insight Card 3 */}
            <div className="glass-card p-6 rounded-xl border-l-4" style={{ borderLeftColor: "#9580ff" }}>
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: "rgba(149, 128, 255, 0.15)" }}>
                  <span className="material-symbols-outlined" style={{ color: "#9580ff", fontSize: "20px" }}>auto_awesome</span>
                </div>
                <div>
                  <h4 className="font-bold text-white">Previsão de Entrega</h4>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>Sprint Atual</p>
                </div>
              </div>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Com base na velocidade atual, você completará 94% das tarefas planejadas até o fim do sprint. 2 tarefas podem precisar de repriorização.
              </p>
            </div>
          </div>
        </div>

        {/* Weekly Comparison Chart Placeholder */}
        <div className="mt-8 glass-card p-6 rounded-xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white">Comparativo Semanal</h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded" style={{ backgroundColor: "#4edea3" }}></div>
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>Esta Semana</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded" style={{ backgroundColor: "#9580ff" }}></div>
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>Semana Passada</span>
              </div>
            </div>
          </div>

          {/* Simple Bar Chart */}
          <div className="flex items-end justify-between gap-2 h-40">
            {["Seg", "Ter", "Qua", "Qui", "Sex", "Sab", "Dom"].map((day, idx) => {
              const thisWeek = [65, 80, 45, 90, 70, 30, 20][idx];
              const lastWeek = [55, 70, 60, 75, 65, 25, 15][idx];
              return (
                <div key={day} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex items-end justify-center gap-1 h-32">
                    <div
                      className="w-3 rounded-t transition-all"
                      style={{ height: `${lastWeek}%`, backgroundColor: "#9580ff" }}
                    />
                    <div
                      className="w-3 rounded-t transition-all"
                      style={{ height: `${thisWeek}%`, backgroundColor: "#4edea3" }}
                    />
                  </div>
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>{day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Floating Action Button */}
        <button
          className="fixed bottom-8 right-8 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform z-50"
          style={{ backgroundColor: "#adc6ff", color: "#131313" }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: "28px" }}>add</span>
        </button>
      </div>
    </div>
  );
}
