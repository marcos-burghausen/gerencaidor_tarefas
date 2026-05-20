import { useAuthStore } from "../stores/authStore";
import { Link } from "react-router-dom";

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="w-full h-full relative p-6 pb-20 md:p-10 overflow-y-auto">
      {/* Background glow effects to keep consistency */}
      <div className="hero-glow hero-glow-left pointer-events-none opacity-40 fixed" />
      <div className="hero-glow hero-glow-right pointer-events-none opacity-40 fixed" />

      <div className="max-w-7xl mx-auto relative z-10 w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
              Olá, {user?.full_name?.split(" ")[0] || user?.email || "Visitante"}! 👋
            </h1>
            <p style={{ color: "var(--text-muted)" }}>
              Este é o seu resumo de produtividade hoje.
            </p>
          </div>
        </div>

        {/* Shortcuts Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="glass-card flex flex-col p-6 rounded-xl hover:-translate-y-1 transition-transform duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg bg-primary text-[#131313]">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1', fontSize: "24px" }}>
                  folder
                </span>
              </div>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Projetos</h3>
            <p className="flex-1 mb-6 text-sm" style={{ color: "var(--text-muted)" }}>
              Gerencie contextos ativos e adicione novas rotinas ao seu fluxo de trabalho.
            </p>
            <Link to="/app/projects" className="primary-cta font-bold mt-auto text-center" style={{ padding: "8px 16px" }}>
              Ver Projetos
            </Link>
          </div>

          <div className="glass-card flex flex-col p-6 rounded-xl hover:-translate-y-1 transition-transform duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg" style={{ backgroundColor: "#9580FF", color: "#131313" }}>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1', fontSize: "24px" }}>
                  assignment
                </span>
              </div>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Tarefas Pendentes</h3>
            <p className="flex-1 mb-6 text-sm" style={{ color: "var(--text-muted)" }}>
              Continue de onde parou e não deixe nenhuma tarefa importante ser esquecida.
            </p>
            <Link to="/app/tasks" className="primary-cta font-bold mt-auto text-center" style={{ backgroundColor: "#9580FF", padding: "8px 16px" }}>
              Minhas Tarefas
            </Link>
          </div>

          <div className="glass-card flex flex-col p-6 rounded-xl hover:-translate-y-1 transition-transform duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg" style={{ backgroundColor: "#FF80BF", color: "#131313" }}>
                <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1', fontSize: "24px" }}>
                  schedule
                </span>
              </div>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Apontar Horas</h3>
            <p className="flex-1 mb-6 text-sm" style={{ color: "var(--text-muted)" }}>
              Acompanhe seu tempo dedicado hoje para manter a visão do seu progresso.
            </p>
            <Link to="/app/hours" className="primary-cta font-bold mt-auto text-center" style={{ backgroundColor: "#FF80BF", padding: "8px 16px" }}>
              Registrar Tempo
            </Link>
          </div>
        </div>

        {/* Activity & Stats row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6 rounded-xl flex flex-col items-center justify-center text-center opacity-70">
            <span className="material-symbols-outlined text-4xl mb-4 text-white opacity-50">data_exploration</span>
            <p className="font-bold text-white">Nenhum dado recente de atividade.</p>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Comece a trabalhar nos seus projetos para ver seu progresso aqui.</p>
          </div>
          <div className="glass-card p-6 rounded-xl flex flex-col items-center justify-center text-center opacity-70">
            <span className="material-symbols-outlined text-4xl mb-4 text-white opacity-50">auto_graph</span>
            <p className="font-bold text-white">Resumo da Semana em breve!</p>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Gráficos detalhados serão exibidos conforme você avança.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
