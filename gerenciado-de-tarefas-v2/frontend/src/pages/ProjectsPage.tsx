import { useState } from "react";

// Mock data for projects
const mockProjects = [
  {
    id: 1,
    name: "Infraestrutura em Nuvem",
    description: "Projetando e implementando uma arquitetura de nuvem escalável multi-região com alta disponibilidade.",
    icon: "cloud_upload",
    color: "#4edea3",
    status: "Ativo",
    statusColor: "#4edea3",
    tasksCompleted: 24,
    tasksTotal: 45,
    hours: "128.5h",
  },
  {
    id: 2,
    name: "Sistema de Design UI",
    description: "Refatorando a biblioteca de componentes globais para corresponder aos novos tokens de identidade visual.",
    icon: "palette",
    color: "#9580ff",
    status: "Revisão",
    statusColor: "#ffd580",
    tasksCompleted: 89,
    tasksTotal: 92,
    hours: "412h",
  },
  {
    id: 3,
    name: "API Gateway V2",
    description: "Implementação de um gateway customizado em Rust para lidar com 10x mais conexões simultâneas.",
    icon: "api",
    color: "#adc6ff",
    status: "Planejamento",
    statusColor: "#adc6ff",
    tasksCompleted: 5,
    tasksTotal: 12,
    hours: "12h",
  },
  {
    id: 4,
    name: "Auditoria de Segurança",
    description: "Avaliação trimestral de segurança e testes de intrusão em todos os endpoints e sub-redes de produção.",
    icon: "shield",
    color: "#ffb4ab",
    status: "Crítico",
    statusColor: "#ffb4ab",
    tasksCompleted: 12,
    tasksTotal: 12,
    hours: "60h",
  },
  {
    id: 5,
    name: "Migração de Legado",
    description: "Movendo dados históricos de servidores SQL on-premise para instâncias distribuídas de MongoDB Atlas.",
    icon: "database",
    color: "#4edea3",
    status: "Em Pausa",
    statusColor: "#ff80bf",
    tasksCompleted: 0,
    tasksTotal: 4,
    hours: "0h",
  },
];

export function ProjectsPage() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="w-full h-full relative p-6 pb-20 md:p-10 overflow-y-auto">
      <div className="hero-glow hero-glow-left pointer-events-none opacity-40 fixed" />
      <div className="hero-glow hero-glow-right pointer-events-none opacity-40 fixed" />

      <div className="max-w-7xl mx-auto relative z-10 w-full">
        {/* Search Bar */}
        <div className="relative max-w-lg mb-8">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-white/40" style={{ fontSize: "20px" }}>
            search
          </span>
          <input
            type="text"
            placeholder="Pesquisar projetos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-primary/50 transition-all"
          />
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Projetos</h1>
            <p style={{ color: "var(--text-muted)" }}>
              Gerencie as iniciativas do seu espaço de trabalho e alocação de recursos.
            </p>
          </div>
          <button className="primary-cta font-bold flex items-center gap-2" style={{ padding: "10px 20px" }}>
            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>add</span>
            Novo Projeto
          </button>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {mockProjects.map((project) => (
            <div
              key={project.id}
              className="glass-card rounded-xl p-6 hover:-translate-y-1 transition-transform duration-300 cursor-pointer group"
            >
              {/* Header with Icon and Status */}
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${project.color}20`, color: project.color }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: "24px", fontVariationSettings: '"FILL" 1' }}>
                    {project.icon}
                  </span>
                </div>
                <span
                  className="px-3 py-1 rounded-full text-xs font-bold"
                  style={{ backgroundColor: `${project.statusColor}15`, color: project.statusColor }}
                >
                  {project.status}
                </span>
              </div>

              {/* Project Name & Description */}
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary transition-colors">
                {project.name}
              </h3>
              <p className="text-sm line-clamp-2 mb-6" style={{ color: "var(--text-muted)" }}>
                {project.description}
              </p>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
                    TAREFAS
                  </p>
                  <p className="text-lg font-bold text-white">
                    {project.tasksCompleted} / {project.tasksTotal}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
                    HORAS
                  </p>
                  <p className="text-lg font-bold text-white">{project.hours}</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mb-4">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${(project.tasksCompleted / project.tasksTotal) * 100}%`,
                    backgroundColor: project.color,
                  }}
                />
              </div>

              {/* Action Button */}
              <button
                className="w-full py-3 rounded-lg font-medium text-sm transition-all hover:brightness-110"
                style={{ backgroundColor: `${project.color}15`, color: project.color }}
              >
                Ver mais
              </button>
            </div>
          ))}

          {/* New Project Card */}
          <div
            className="glass-card rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-white/5 transition-all border-2 border-dashed border-white/10 hover:border-primary/30 min-h-[320px]"
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
              style={{ backgroundColor: "rgba(173, 198, 255, 0.1)" }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "32px", color: "#adc6ff" }}>
                add_circle
              </span>
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Novo Projeto</h3>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Inicie uma nova trilha de produtividade
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
