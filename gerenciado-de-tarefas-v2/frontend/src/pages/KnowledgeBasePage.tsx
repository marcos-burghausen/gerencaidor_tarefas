import { useState } from "react";

// Mock data for knowledge base
const mockFavorites = [
  { id: 1, name: "Diário", icon: "book", color: "#4edea3" },
  { id: 2, name: "Estudos PHP", icon: "edit", color: "#ff80bf" },
];

const mockPrivateFolders = [
  { 
    id: 1, 
    name: "LARAVEL", 
    icon: "circle", 
    color: "#ffd580",
    expanded: false,
    children: []
  },
  { 
    id: 2, 
    name: "Lista de leituras", 
    icon: "circle", 
    color: "#ff80bf",
    expanded: true,
    children: []
  },
];

const mockDocuments = [
  {
    id: 1,
    title: "The Apportionment Problem",
    status: "Não iniciado",
    statusColor: "#ffb4ab",
    type: "Seminário",
    typeColor: "#9580ff",
    createdAt: "January 9, 2024",
  },
  {
    id: 2,
    title: "Baroque Forms: Kandinsky",
    status: "Concluído",
    statusColor: "#4edea3",
    type: "Leitura",
    typeColor: "#4edea3",
    createdAt: "January 9, 2024",
  },
  {
    id: 3,
    title: "Kazuo Ishiguro: Discussion",
    status: "Em andamento",
    statusColor: "#ffd580",
    type: "Grupo de Estudo",
    typeColor: "#adc6ff",
    createdAt: "January 9, 2024",
  },
];

const mockSelectedDoc = {
  id: 2,
  title: "Estudos PHP",
  description: "Repositório de anotações, cursos e snippets de código para aprimoramento em PHP Moderno.",
  icon: "edit",
  iconColor: "#ff80bf",
  createdAt: "May 15, 2026 11:42 PM",
  tags: ["Documentação", "Backend"],
  content: `Para configurar o ambiente de testes com PHPUnit no Laravel, utilize o comando abaixo para gerar o arquivo de configuração inicial:

\`\`\`php
$response = $this->postJson('/api/create', [
    'name' => 'João',
    'email' => 'joao@example.com',
    'password' => 'Teste123@'
]);

$response->assertStatus(201);
\`\`\``,
};

export function KnowledgeBasePage() {
  const [selectedDocId, setSelectedDocId] = useState<number | null>(2);
  const [activeTab, setActiveTab] = useState<"all" | "status">("all");

  return (
    <div className="w-full h-full flex overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[240px] h-full flex-shrink-0 flex flex-col border-r border-white/10 bg-surface/50">
        {/* Logo */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary" style={{ fontSize: "20px" }}>hub</span>
            <span className="font-bold text-white text-sm">Task History Hub</span>
            <span className="material-symbols-outlined text-white/40 ml-auto" style={{ fontSize: "18px" }}>expand_more</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-2">
          <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-white/70 hover:bg-white/5 rounded-lg transition-colors">
            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>arrow_back</span>
            Voltar ao Hub
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-white/70 hover:bg-white/5 rounded-lg transition-colors">
            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>search</span>
            Pesquisar
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-white/70 hover:bg-white/5 rounded-lg transition-colors">
            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>notifications</span>
            Atualizações
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-white/70 hover:bg-white/5 rounded-lg transition-colors">
            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>settings</span>
            Configurações
          </button>
        </nav>

        {/* Favorites */}
        <div className="px-3 pt-4">
          <p className="text-xs uppercase tracking-wider font-bold mb-2" style={{ color: "var(--text-muted)" }}>
            FAVORITOS
          </p>
          {mockFavorites.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedDocId(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors ${
                selectedDocId === item.id ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5"
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "18px", color: item.color }}>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </div>

        {/* Private Folders */}
        <div className="px-3 pt-4 flex-1 overflow-y-auto">
          <p className="text-xs uppercase tracking-wider font-bold mb-2" style={{ color: "var(--text-muted)" }}>
            PRIVADO
          </p>
          {mockPrivateFolders.map((folder) => (
            <div key={folder.id}>
              <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-white/70 hover:bg-white/5 rounded-lg transition-colors">
                <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>
                  {folder.expanded ? "expand_more" : "chevron_right"}
                </span>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: folder.color }}></span>
                {folder.name}
              </button>
            </div>
          ))}
          <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-white/40 hover:text-white/70 rounded-lg transition-colors">
            <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>add</span>
            Nova página
          </button>
        </div>

        {/* Trash */}
        <div className="p-3 border-t border-white/10">
          <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-white/40 hover:text-white/70 rounded-lg transition-colors">
            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>delete</span>
            Lixeira
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm mb-6" style={{ color: "var(--text-muted)" }}>
          <span>Base de Consulta</span>
          <span>/</span>
          <span className="text-white font-medium">{mockSelectedDoc.title}</span>
          <button className="ml-auto text-sm hover:text-white transition-colors">Compartilhar</button>
          <button className="text-white/40 hover:text-white transition-colors">
            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>more_horiz</span>
          </button>
        </div>

        {/* Document Header */}
        <div className="flex items-start gap-4 mb-8">
          <div
            className="w-16 h-16 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${mockSelectedDoc.iconColor}20` }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: "32px", color: mockSelectedDoc.iconColor }}>
              {mockSelectedDoc.icon}
            </span>
          </div>
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-white mb-2">{mockSelectedDoc.title}</h1>
            <p className="text-lg" style={{ color: "var(--text-muted)" }}>{mockSelectedDoc.description}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mb-6 border-b border-white/10">
          {[
            { key: "all", label: "Todos os registros", icon: "grid_view" },
            { key: "status", label: "Quadro de Status", icon: "view_kanban" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
                activeTab === tab.key
                  ? "border-white text-white"
                  : "border-transparent text-white/60 hover:text-white"
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
          <div className="flex-1" />
          <div className="flex items-center gap-2 pb-2">
            <button className="px-3 py-1.5 rounded text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors">
              <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>sort</span>
              Ordenar
            </button>
            <button className="px-3 py-1.5 rounded text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors">
              <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>filter_list</span>
              Filtrar
            </button>
            <button className="px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors" style={{ backgroundColor: "#4edea3", color: "#131313" }}>
              Novo
              <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>expand_more</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="glass-card rounded-xl overflow-hidden mb-8">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-4 py-3 text-left text-xs uppercase tracking-wider font-bold" style={{ color: "var(--text-muted)" }}>
                  NOME
                </th>
                <th className="px-4 py-3 text-left text-xs uppercase tracking-wider font-bold" style={{ color: "var(--text-muted)" }}>
                  STATUS
                </th>
                <th className="px-4 py-3 text-left text-xs uppercase tracking-wider font-bold" style={{ color: "var(--text-muted)" }}>
                  TIPO
                </th>
                <th className="px-4 py-3 text-left text-xs uppercase tracking-wider font-bold" style={{ color: "var(--text-muted)" }}>
                  CRIADO EM
                </th>
                <th className="px-4 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {mockDocuments.map((doc) => (
                <tr key={doc.id} className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer">
                  <td className="px-4 py-4 flex items-center gap-3">
                    <span className="text-sm" style={{ color: "var(--text-muted)" }}>us</span>
                    <span className="text-white font-medium">{doc.title}</span>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className="px-3 py-1 rounded text-xs font-bold"
                      style={{ backgroundColor: `${doc.statusColor}15`, color: doc.statusColor }}
                    >
                      {doc.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className="px-3 py-1 rounded text-xs font-bold"
                      style={{ backgroundColor: `${doc.typeColor}15`, color: doc.typeColor }}
                    >
                      {doc.type}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm" style={{ color: "var(--text-muted)" }}>
                    {doc.createdAt}
                  </td>
                  <td className="px-4 py-4">
                    <button className="p-1 hover:bg-white/10 rounded transition-colors">
                      <span className="material-symbols-outlined text-white/40" style={{ fontSize: "18px" }}>add</span>
                    </button>
                  </td>
                </tr>
              ))}
              <tr>
                <td colSpan={5} className="px-4 py-3">
                  <button className="text-sm text-white/40 hover:text-white/70 transition-colors">
                    + Novo
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          <div className="px-4 py-2 border-t border-white/10 text-sm" style={{ color: "var(--text-muted)" }}>
            COUNT: {mockDocuments.length}
          </div>
        </div>

        {/* Selected Document Content */}
        <div className="glass-card rounded-xl p-6">
          <button className="flex items-center gap-2 text-sm font-medium mb-4" style={{ color: "var(--text-muted)" }}>
            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>expand_more</span>
            Configurações de ambiente (PHPUnit)
          </button>

          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm" style={{ color: "var(--text-muted)" }}>Criado em</span>
              <span className="text-sm text-white">{mockSelectedDoc.createdAt}</span>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm" style={{ color: "var(--text-muted)" }}>Tags</span>
              <div className="flex gap-2">
                {mockSelectedDoc.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded text-xs font-bold"
                    style={{ backgroundColor: idx === 0 ? "rgba(149, 128, 255, 0.15)" : "rgba(78, 222, 163, 0.15)", color: idx === 0 ? "#9580ff" : "#4edea3" }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4">
              <p className="text-white mb-4">
                Para configurar o ambiente de testes com PHPUnit no Laravel, utilize o comando abaixo para gerar o arquivo de configuração inicial:
              </p>
              <div className="bg-[#1a1a1a] rounded-lg p-4 font-mono text-sm overflow-x-auto">
                <pre className="text-white/80">
                  <span style={{ color: "#9580ff" }}>$response</span> = <span style={{ color: "#4edea3" }}>$this</span>-&gt;postJson(<span style={{ color: "#ffd580" }}>'/api/create'</span>, [
                    <span style={{ color: "#ffd580" }}>'name'</span> =&gt; <span style={{ color: "#ffd580" }}>'João'</span>,
                    <span style={{ color: "#ffd580" }}>'email'</span> =&gt; <span style={{ color: "#ffd580" }}>'joao@example.com'</span>,
                    <span style={{ color: "#ffd580" }}>'password'</span> =&gt; <span style={{ color: "#ffd580" }}>'Teste123@'</span>
]);

<span style={{ color: "#9580ff" }}>$response</span>-&gt;assertStatus(<span style={{ color: "#4edea3" }}>201</span>);
                </pre>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
