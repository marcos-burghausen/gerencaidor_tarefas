import { useState } from "react";

// Mock data for projects
const mockProjects = [
  {
    id: 1,
    name: "Infraestrutura em Nuvem",
    description: "Projetando e implementando uma arquitetura de nuvem escalável multi-região com alta disponibilidade.",
    icon: "trending_up",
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
    icon: "edit",
    color: "#9580ff",
    status: "Revisão",
    statusColor: "#fbbf24",
    tasksCompleted: 89,
    tasksTotal: 92,
    hours: "412h",
  },
  {
    id: 3,
    name: "API Gateway V2",
    description: "Implementação de um gateway customizado em Rust para lidar com 10x mais conexões simultâneas.",
    icon: "terminal",
    color: "#60a5fa",
    status: "Planejamento",
    statusColor: "#60a5fa",
    tasksCompleted: 5,
    tasksTotal: 12,
    hours: "12h",
  },
  {
    id: 4,
    name: "Auditoria de Segurança",
    description: "Avaliação trimestral de segurança e testes de intrusão em todos os endpoints e sub-redes de produção.",
    icon: "shield",
    color: "#f87171",
    status: "Crítico",
    statusColor: "#f87171",
    tasksCompleted: 12,
    tasksTotal: 12,
    hours: "60h",
  },
  {
    id: 5,
    name: "Migração de Legado",
    description: "Movendo dados históricos de servidores SQL on-premise para instâncias distribuídas de MongoDB Atlas.",
    icon: "layers",
    color: "#4edea3",
    status: "Em Pausa",
    statusColor: "#f472b6",
    tasksCompleted: 0,
    tasksTotal: 4,
    hours: "0h",
  },
];

export function ProjectsPage() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="min-h-full p-6" style={{ backgroundColor: "var(--bg-primary, #0f0f1a)" }}>
      {/* Search Bar */}
      <div className="relative max-w-lg mb-8">
        <span 
          className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2" 
          style={{ color: "var(--text-muted, #64748b)" }}
        >
          search
        </span>
        <input
          type="text"
          placeholder="Pesquisar projetos..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          style={{ 
            backgroundColor: "var(--bg-secondary, #1a1a2e)", 
            border: "1px solid var(--border-color, #2a2a40)" 
          }}
        />
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-1">Projetos</h1>
          <p style={{ color: "var(--text-muted, #64748b)" }}>
            Gerencie as iniciativas do seu espaço de trabalho e alocação de recursos.
          </p>
        </div>
        <button 
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium hover:opacity-90 transition-opacity"
          style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)", color: "#fff" }}
        >
          <span className="material-symbols-outlined text-lg">add</span>
          Novo Projeto
        </button>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {mockProjects.map((project) => (
          <div
            key={project.id}
            className="rounded-xl p-6 hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
            style={{ backgroundColor: "var(--bg-secondary, #1a1a2e)", border: "1px solid var(--border-color, #2a2a40)" }}
          >
            {/* Header with Icon and Status */}
            <div className="flex items-start justify-between mb-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${project.color}20`, color: project.color }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: "24px" }}>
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
            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
              {project.name}
            </h3>
            <p className="text-sm line-clamp-2 mb-6" style={{ color: "var(--text-muted, #64748b)" }}>
              {project.description}
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted, #64748b)" }}>
                  TAREFAS
                </p>
                <p className="text-lg font-bold text-white">
                  {project.tasksCompleted} / {project.tasksTotal}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted, #64748b)" }}>
                  HORAS
                </p>
                <p className="text-lg font-bold text-white">{project.hours}</p>
              </div>
            </div>

            {/* Action Button */}
            <button
              className="w-full py-3 rounded-lg font-medium text-sm transition-all hover:opacity-80"
              style={{ backgroundColor: `${project.color}15`, color: project.color }}
            >
              Ver mais
            </button>
          </div>
        ))}

        {/* New Project Card */}
        <div
          className="rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-white/5 transition-all border-2 border-dashed min-h-[320px]"
          style={{ borderColor: "var(--border-color, #2a2a40)" }}
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
            style={{ backgroundColor: "rgba(96, 165, 250, 0.1)" }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: "32px", color: "#60a5fa" }}>
              add_circle
            </span>
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Novo Projeto</h3>
          <p className="text-sm" style={{ color: "var(--text-muted, #64748b)" }}>
            Inicie uma nova trilha de produtividade
          </p>
        </div>
      </div>
    </div>
  );
}
