import { useState } from "react";

// Mock data for admin page
const mockSystemHealth = {
  apiLatency: "42ms",
  apiLatencyChange: "-12%",
  storage: "1.2 TB",
  storageUsed: 82,
  errorRate: "0.04%",
  errorStatus: "Estável",
  systemStatus: "SISTEMAS OPERACIONAIS",
};

const mockUsers = [
  {
    id: 1,
    initials: "JD",
    name: "Julian D'Amico",
    email: "julian.d@taskhub.io",
    status: "Ativo",
    statusColor: "#4edea3",
    role: "Admin",
    lastActivity: "há 2 min",
  },
  {
    id: 2,
    initials: "SM",
    name: "Sarah Meyer",
    email: "s.meyer@taskhub.io",
    status: "Ativo",
    statusColor: "#4edea3",
    role: "Membro",
    lastActivity: "há 1 hora",
  },
  {
    id: 3,
    initials: "RK",
    name: "Robert Kane",
    email: "r.kane@taskhub.io",
    status: "Inativo",
    statusColor: "#ffffff60",
    role: "Membro",
    lastActivity: "há 3 dias",
  },
];

const mockConfigs = [
  {
    id: 1,
    icon: "shield",
    title: "Exigir 2FA",
    description: "Obrigatório para cargos Admin",
    enabled: true,
  },
  {
    id: 2,
    icon: "auto_delete",
    title: "Limpeza Automática",
    description: "Apagar registros com mais de 90 dias",
    enabled: false,
  },
  {
    id: 3,
    icon: "public",
    title: "Acesso Público à API",
    description: "Permitir buscas de clientes externos",
    enabled: true,
  },
];

// Mock latency chart data
const mockLatencyData = [
  45, 42, 48, 44, 50, 46, 52, 48, 45, 55, 58, 52, 48, 45, 42, 38, 42, 45, 48, 52, 48, 45, 42
];

export function AdminPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [configs, setConfigs] = useState(mockConfigs);

  const toggleConfig = (id: number) => {
    setConfigs(configs.map(c => c.id === id ? { ...c, enabled: !c.enabled } : c));
  };

  return (
    <div className="w-full h-full relative p-6 pb-20 md:p-10 overflow-y-auto">
      <div className="hero-glow hero-glow-left pointer-events-none opacity-40 fixed" />
      <div className="hero-glow hero-glow-right pointer-events-none opacity-40 fixed" />

      <div className="max-w-7xl mx-auto relative z-10 w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">Saúde da Plataforma</h1>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "#4edea3" }}></span>
            <span className="text-sm font-bold text-white">{mockSystemHealth.systemStatus}</span>
          </div>
        </div>

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* API Latency Chart */}
          <div className="lg:col-span-2 glass-card p-6 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>
                  LATÊNCIA DA API (GLOBAL)
                </p>
                <div className="flex items-end gap-2">
                  <p className="text-4xl font-bold text-white">{mockSystemHealth.apiLatency}</p>
                  <span className="text-sm mb-1" style={{ color: "#ff80bf" }}>({mockSystemHealth.apiLatencyChange})</span>
                </div>
              </div>
              <span className="px-3 py-1 rounded text-xs font-bold bg-white/10 text-white/60">
                Últimas 24 Horas
              </span>
            </div>

            {/* Simple Bar Chart */}
            <div className="flex items-end justify-between gap-1 h-32">
              {mockLatencyData.map((value, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-t transition-all hover:opacity-80"
                  style={{
                    height: `${(value / 60) * 100}%`,
                    backgroundColor: value > 50 ? "#9580ff" : "#4edea380",
                  }}
                />
              ))}
            </div>
          </div>

          {/* Right Stats Column */}
          <div className="space-y-6">
            {/* Storage */}
            <div className="glass-card p-6 rounded-xl">
              <div className="flex items-start justify-between mb-4">
                <span className="material-symbols-outlined text-white/60" style={{ fontSize: "24px" }}>database</span>
                <span className="text-xs uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>ARMAZENAMENTO</span>
              </div>
              <div className="flex items-end justify-between">
                <p className="text-3xl font-bold text-white">{mockSystemHealth.storage}</p>
                <span className="text-sm" style={{ color: "var(--text-muted)" }}>{mockSystemHealth.storageUsed}% Usado</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full mt-4 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${mockSystemHealth.storageUsed}%`,
                    background: "linear-gradient(90deg, #4edea3 0%, #ff80bf 100%)",
                  }}
                />
              </div>
            </div>

            {/* Error Rate */}
            <div className="glass-card p-6 rounded-xl">
              <div className="flex items-start justify-between mb-4">
                <span className="material-symbols-outlined text-white/60" style={{ fontSize: "24px" }}>bug_report</span>
                <span className="text-xs uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>TAXA DE ERRO</span>
              </div>
              <p className="text-3xl font-bold text-white mb-1">{mockSystemHealth.errorRate}</p>
              <p className="text-sm" style={{ color: "#4edea3" }}>{mockSystemHealth.errorStatus}</p>
            </div>
          </div>
        </div>

        {/* System Configuration */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-6">
            <span className="material-symbols-outlined text-white/60" style={{ fontSize: "20px" }}>tune</span>
            <h2 className="text-xl font-bold text-white">Configuração do Sistema</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {configs.map((config) => (
              <div key={config.id} className="glass-card p-5 rounded-xl">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: config.enabled ? "rgba(78, 222, 163, 0.15)" : "rgba(255, 255, 255, 0.05)" }}
                    >
                      <span
                        className="material-symbols-outlined"
                        style={{ fontSize: "20px", color: config.enabled ? "#4edea3" : "#ffffff60" }}
                      >
                        {config.icon}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-bold text-white">{config.title}</h3>
                      <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{config.description}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleConfig(config.id)}
                    className={`w-12 h-6 rounded-full transition-colors relative ${
                      config.enabled ? "bg-primary" : "bg-white/20"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all ${
                        config.enabled ? "right-0.5" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* User Management */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-white/60" style={{ fontSize: "20px" }}>group</span>
              <h2 className="text-xl font-bold text-white">Gestão de Usuários</h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-white/40" style={{ fontSize: "18px" }}>
                  filter_list
                </span>
                <input
                  type="text"
                  placeholder="Filtrar por cargo..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-48 bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-primary/50 transition-all"
                />
              </div>
              <button className="primary-cta font-bold flex items-center gap-2" style={{ padding: "8px 16px" }}>
                <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>add</span>
                Adicionar Usuário
              </button>
            </div>
          </div>

          {/* Users Table */}
          <div className="glass-card rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="px-6 py-4 text-left text-xs uppercase tracking-wider font-bold" style={{ color: "var(--text-muted)" }}>
                    USUÁRIO
                  </th>
                  <th className="px-6 py-4 text-left text-xs uppercase tracking-wider font-bold" style={{ color: "var(--text-muted)" }}>
                    STATUS
                  </th>
                  <th className="px-6 py-4 text-left text-xs uppercase tracking-wider font-bold" style={{ color: "var(--text-muted)" }}>
                    CARGO
                  </th>
                  <th className="px-6 py-4 text-left text-xs uppercase tracking-wider font-bold" style={{ color: "var(--text-muted)" }}>
                    ÚLTIMA ATIVIDADE
                  </th>
                  <th className="px-6 py-4 text-left text-xs uppercase tracking-wider font-bold" style={{ color: "var(--text-muted)" }}>
                    AÇÕES
                  </th>
                </tr>
              </thead>
              <tbody>
                {mockUsers.map((user) => (
                  <tr key={user.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
                          style={{ backgroundColor: "#4edea3", color: "#131313" }}
                        >
                          {user.initials}
                        </div>
                        <div>
                          <p className="font-medium text-white">{user.name}</p>
                          <p className="text-xs" style={{ color: "var(--text-muted)" }}>{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-bold"
                        style={{ backgroundColor: `${user.statusColor}15`, color: user.statusColor }}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-white">{user.role}</td>
                    <td className="px-6 py-4 text-sm" style={{ color: "var(--text-muted)" }}>{user.lastActivity}</td>
                    <td className="px-6 py-4">
                      <button className="p-2 hover:bg-white/10 rounded transition-colors">
                        <span className="material-symbols-outlined text-white/40" style={{ fontSize: "18px" }}>more_vert</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
