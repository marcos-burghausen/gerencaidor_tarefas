"use client"

import { useState } from "react"
import { 
  Search, 
  Clock, 
  Settings, 
  ChevronRight, 
  Plus, 
  Trash2,
  ArrowLeft,
  LayoutGrid,
  Columns,
  SlidersHorizontal,
  Filter,
  ChevronDown
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Notion-style data structure
const sidebarPages = {
  favorites: [
    { id: "1", icon: "📓", title: "Diario", isActive: false },
    { id: "2", icon: "✏️", title: "Estudos PHP", isActive: true },
  ],
  private: [
    { id: "3", icon: "🔥", title: "LARAVEL", hasChildren: true },
    { id: "4", icon: "📕", title: "Lista de leituras", hasChildren: true },
  ]
}

const tableData = [
  { 
    id: "1", 
    icon: "🇺🇸", 
    name: "The Apportionment Problem", 
    status: { label: "Nao iniciado", color: "bg-yellow-900/40 text-yellow-500" },
    type: { label: "Seminario", color: "bg-blue-900/40 text-blue-400" },
    createdAt: "January 9, 2024"
  },
  { 
    id: "2", 
    icon: "🎨", 
    name: "Baroque Forms: Kandinsky", 
    status: { label: "Concluido", color: "bg-green-900/40 text-green-500" },
    type: { label: "Leitura", color: "bg-purple-900/40 text-purple-400" },
    createdAt: "January 9, 2024"
  },
  { 
    id: "3", 
    icon: "💬", 
    name: "Kazuo Ishiguro: Discussion", 
    status: { label: "Em andamento", color: "bg-blue-900/40 text-blue-400" },
    type: { label: "Grupo de Estudo", color: "bg-orange-900/40 text-orange-400" },
    createdAt: "January 9, 2024"
  },
]

const pageContent = {
  title: "Estudos PHP",
  icon: "✏️",
  description: "Repositorio de anotacoes, cursos e snippets de codigo para aprimoramento em PHP Moderno.",
  sections: [
    {
      id: "1",
      title: "Configuracoes de ambiente (PHPUnit)",
      createdAt: "May 15, 2026 11:42 PM",
      tags: [
        { label: "Documentacao", color: "bg-blue-900/40 text-blue-400" },
        { label: "Backend", color: "bg-purple-900/40 text-purple-400" },
      ],
      content: `Para configurar o ambiente de testes com PHPUnit no Laravel, utilize o comando abaixo para gerar o arquivo de configuracao inicial:`,
      code: `$response = $this->postJson('/api/create', [
    'name' => 'Joao',
    'email' => 'joao@example.com',
    'password' => 'Teste123@'
]);

$response->assertStatus(201);`
    }
  ]
}

export default function KnowledgePage() {
  const [activeView, setActiveView] = useState<"table" | "board">("table")
  const [selectedPage, setSelectedPage] = useState<string | null>("2")

  return (
    <div className="flex h-[calc(100vh-120px)] -m-6 bg-[#191919]">
      {/* Notion-style Sidebar */}
      <aside className="w-60 bg-[#131313] flex flex-col border-r border-[#373737] shrink-0">
        {/* Workspace Switcher */}
        <div className="p-3 flex items-center justify-between hover:bg-[#2c2c2c] cursor-pointer group">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
              T
            </div>
            <span className="text-sm font-medium text-white truncate">Task History Hub</span>
          </div>
          <ChevronDown className="w-4 h-4 text-[#9b9b9b] group-hover:text-white" />
        </div>

        {/* Quick Links */}
        <nav className="mt-2 px-2 text-[#9b9b9b] text-sm">
          <div className="flex items-center gap-2 p-1.5 hover:bg-[#2c2c2c] rounded cursor-pointer text-white font-medium">
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Hub</span>
          </div>
          <div className="flex items-center gap-2 p-1.5 hover:bg-[#2c2c2c] rounded cursor-pointer">
            <Search className="w-4 h-4" />
            <span>Pesquisar</span>
          </div>
          <div className="flex items-center gap-2 p-1.5 hover:bg-[#2c2c2c] rounded cursor-pointer">
            <Clock className="w-4 h-4" />
            <span>Atualizacoes</span>
          </div>
          <div className="flex items-center gap-2 p-1.5 hover:bg-[#2c2c2c] rounded cursor-pointer">
            <Settings className="w-4 h-4" />
            <span>Configuracoes</span>
          </div>
        </nav>

        {/* Pages List */}
        <div className="mt-6 flex-1 overflow-y-auto px-2">
          <p className="text-[11px] font-bold text-[#9b9b9b] px-2 mb-2 uppercase tracking-wider">
            Favoritos
          </p>
          <div className="space-y-0.5 text-sm">
            {sidebarPages.favorites.map((page) => (
              <div
                key={page.id}
                onClick={() => setSelectedPage(page.id)}
                className={cn(
                  "flex items-center gap-2 p-1.5 rounded cursor-pointer group text-white",
                  selectedPage === page.id ? "bg-[#2c2c2c]" : "hover:bg-[#2c2c2c]"
                )}
              >
                <span>{page.icon}</span>
                <span className={cn("truncate", selectedPage === page.id && "font-medium")}>
                  {page.title}
                </span>
              </div>
            ))}
          </div>

          <p className="text-[11px] font-bold text-[#9b9b9b] px-2 mt-6 mb-2 uppercase tracking-wider">
            Privado
          </p>
          <div className="space-y-0.5 text-sm text-white">
            {sidebarPages.private.map((page) => (
              <div
                key={page.id}
                className="flex items-center gap-2 p-1.5 hover:bg-[#2c2c2c] rounded cursor-pointer group"
              >
                {page.hasChildren && (
                  <ChevronRight className="w-3.5 h-3.5 text-[#9b9b9b]" />
                )}
                <span>{page.icon}</span>
                <span className="truncate">{page.title}</span>
              </div>
            ))}
            <div className="flex items-center gap-2 p-1.5 hover:bg-[#2c2c2c] rounded cursor-pointer text-[#9b9b9b] italic">
              <Plus className="w-4 h-4" />
              <span>Nova pagina</span>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="p-2 border-t border-[#373737] text-sm text-[#9b9b9b]">
          <div className="flex items-center gap-2 p-1.5 hover:bg-[#2c2c2c] rounded cursor-pointer">
            <Trash2 className="w-4 h-4" />
            <span>Lixeira</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-[#191919] overflow-y-auto">
        {/* Top Navigation Bar */}
        <header className="h-11 flex items-center justify-between px-4 sticky top-0 bg-[#191919] z-10">
          <nav className="flex items-center gap-2 text-sm">
            <div className="flex items-center gap-1.5 text-[#9b9b9b]">
              <span className="hover:bg-[#2c2c2c] px-1.5 py-0.5 rounded cursor-pointer">
                Base de Consulta
              </span>
              <span>/</span>
              <span className="text-white font-medium hover:bg-[#2c2c2c] px-1.5 py-0.5 rounded cursor-pointer">
                Estudos PHP
              </span>
            </div>
          </nav>
          <div className="flex items-center gap-3 text-[#9b9b9b] text-sm">
            <span className="hover:bg-[#2c2c2c] px-2 py-1 rounded cursor-pointer">Compartilhar</span>
          </div>
        </header>

        {/* Page Cover */}
        <div className="h-40 w-full overflow-hidden bg-gradient-to-r from-slate-900 to-slate-700 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#191919]/50" />
        </div>

        {/* Page Content Container */}
        <div className="max-w-5xl w-full mx-auto px-12 pb-20 -mt-10 relative z-20">
          {/* Page Icon & Title */}
          <div className="mb-8">
            <div className="text-7xl mb-4">{pageContent.icon}</div>
            <h1 className="text-4xl font-bold text-white mb-2">{pageContent.title}</h1>
            <p className="text-[#9b9b9b] text-sm">{pageContent.description}</p>
          </div>

          {/* View Tabs */}
          <div className="flex items-center border-b border-[#373737] mb-6">
            <button
              onClick={() => setActiveView("table")}
              className={cn(
                "px-3 py-2 text-sm font-medium border-b-2 flex items-center gap-2",
                activeView === "table"
                  ? "border-white text-white"
                  : "border-transparent text-[#9b9b9b] hover:bg-[#2c2c2c]"
              )}
            >
              <LayoutGrid className="w-4 h-4" />
              Todos os registros
            </button>
            <button
              onClick={() => setActiveView("board")}
              className={cn(
                "px-3 py-2 text-sm font-medium border-b-2 flex items-center gap-2",
                activeView === "board"
                  ? "border-white text-white"
                  : "border-transparent text-[#9b9b9b] hover:bg-[#2c2c2c]"
              )}
            >
              <Columns className="w-4 h-4" />
              Quadro de Status
            </button>
            <div className="ml-auto flex items-center gap-2">
              <div className="flex items-center gap-1 text-[#9b9b9b] text-sm hover:bg-[#2c2c2c] px-2 py-1 rounded cursor-pointer">
                <SlidersHorizontal className="w-4 h-4" />
                <span>Ordenar</span>
              </div>
              <div className="flex items-center gap-1 text-[#9b9b9b] text-sm hover:bg-[#2c2c2c] px-2 py-1 rounded cursor-pointer">
                <Filter className="w-4 h-4" />
                <span>Filtrar</span>
              </div>
              <Button className="bg-[#2383e2] hover:bg-[#2383e2]/90 text-white text-sm px-3 py-1 h-8 font-medium">
                Novo
                <ChevronDown className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>

          {/* Table View */}
          {activeView === "table" && (
            <div className="w-full overflow-x-auto border-t border-l border-[#373737]">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-transparent text-[#9b9b9b] text-[12px] uppercase font-semibold">
                    <th className="border-r border-b border-[#373737] p-2 text-left w-1/3">Nome</th>
                    <th className="border-r border-b border-[#373737] p-2 text-left">Status</th>
                    <th className="border-r border-b border-[#373737] p-2 text-left">Tipo</th>
                    <th className="border-r border-b border-[#373737] p-2 text-left">Criado em</th>
                    <th className="border-r border-b border-[#373737] p-2 text-left w-10">
                      <Plus className="w-4 h-4" />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((row) => (
                    <tr key={row.id} className="hover:bg-[#2c2c2c] cursor-pointer group">
                      <td className="border-r border-b border-[#373737] p-2">
                        <div className="flex items-center gap-2">
                          <span>{row.icon}</span>
                          <span className="text-white">{row.name}</span>
                        </div>
                      </td>
                      <td className="border-r border-b border-[#373737] p-2">
                        <span className={cn("px-2 py-0.5 rounded text-xs font-medium", row.status.color)}>
                          {row.status.label}
                        </span>
                      </td>
                      <td className="border-r border-b border-[#373737] p-2">
                        <span className={cn("px-2 py-0.5 rounded text-xs font-medium", row.type.color)}>
                          {row.type.label}
                        </span>
                      </td>
                      <td className="border-r border-b border-[#373737] p-2 text-[#9b9b9b] text-sm">
                        {row.createdAt}
                      </td>
                      <td className="border-r border-b border-[#373737] p-2"></td>
                    </tr>
                  ))}
                  {/* Add new row */}
                  <tr className="hover:bg-[#2c2c2c] cursor-pointer">
                    <td colSpan={5} className="border-r border-b border-[#373737] p-2 text-[#9b9b9b]">
                      <div className="flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        <span>Novo</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
              <p className="text-[#9b9b9b] text-sm p-2">COUNT: {tableData.length}</p>
            </div>
          )}

          {/* Board View */}
          {activeView === "board" && (
            <div className="grid grid-cols-3 gap-4">
              {["Nao iniciado", "Em andamento", "Concluido"].map((status) => (
                <div key={status} className="bg-[#131313] rounded-lg p-3">
                  <h3 className="text-sm font-medium text-[#9b9b9b] mb-3 uppercase tracking-wider">
                    {status}
                  </h3>
                  <div className="space-y-2">
                    {tableData
                      .filter((item) => item.status.label === status)
                      .map((item) => (
                        <div
                          key={item.id}
                          className="bg-[#2c2c2c] rounded p-3 hover:bg-[#373737] cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <span>{item.icon}</span>
                            <span className="text-white text-sm">{item.name}</span>
                          </div>
                          <div className="mt-2">
                            <span className={cn("px-2 py-0.5 rounded text-xs font-medium", item.type.color)}>
                              {item.type.label}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Content Sections */}
          <div className="mt-12 space-y-8">
            {pageContent.sections.map((section) => (
              <div key={section.id} className="space-y-4">
                {/* Toggle Header */}
                <div className="flex items-center gap-2 cursor-pointer hover:bg-[#2c2c2c] p-2 -mx-2 rounded">
                  <ChevronDown className="w-5 h-5 text-[#9b9b9b]" />
                  <h2 className="text-xl font-semibold text-white">{section.title}</h2>
                </div>

                {/* Metadata */}
                <div className="space-y-2 text-sm pl-7">
                  <div className="flex items-center gap-2">
                    <span className="text-[#9b9b9b] w-24">Criado em</span>
                    <span className="text-white">{section.createdAt}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#9b9b9b] w-24">Tags</span>
                    <div className="flex gap-2">
                      {section.tags.map((tag, index) => (
                        <span key={index} className={cn("px-2 py-0.5 rounded text-xs font-medium", tag.color)}>
                          {tag.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="pl-7">
                  <p className="text-white mb-4">{section.content}</p>
                  
                  {/* Code Block */}
                  {section.code && (
                    <pre className="bg-[#131313] border border-[#373737] rounded-lg p-4 overflow-x-auto">
                      <code className="text-sm font-mono text-[#9b9b9b]">
                        {section.code.split('\n').map((line, i) => (
                          <div key={i} className="leading-relaxed">
                            {line.includes('$') ? (
                              <span>
                                {line.split(/(\$\w+|'[^']*'|->|=>)/).map((part, j) => {
                                  if (part.startsWith('$')) return <span key={j} className="text-purple-400">{part}</span>
                                  if (part.startsWith("'")) return <span key={j} className="text-green-400">{part}</span>
                                  if (part === '->' || part === '=>') return <span key={j} className="text-blue-400">{part}</span>
                                  return <span key={j}>{part}</span>
                                })}
                              </span>
                            ) : (
                              line || '\u00A0'
                            )}
                          </div>
                        ))}
                      </code>
                    </pre>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
