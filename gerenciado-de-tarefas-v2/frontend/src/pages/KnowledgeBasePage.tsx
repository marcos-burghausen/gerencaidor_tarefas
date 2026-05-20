export function KnowledgeBasePage() {
  return (
    <div className="w-full h-full relative p-6 pb-20 md:p-10 overflow-y-auto">
      <div className="hero-glow hero-glow-left pointer-events-none opacity-40 fixed" />
      <div className="hero-glow hero-glow-right pointer-events-none opacity-40 fixed" />
      <div className="max-w-7xl mx-auto relative z-10 w-full">
        <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Base de Conhecimento</h1>
        <p style={{ color: "var(--text-muted)" }}>Documentação e referências úteis do seu projeto.</p>
        <div className="glass-card mt-8 p-10 text-center rounded-xl">
          <span className="material-symbols-outlined text-5xl mb-4 opacity-50 text-white">construction</span>
          <h2 className="text-xl font-bold text-white mb-2">Em Construção</h2>
          <p style={{ color: "var(--text-muted)" }}>Esta página está sendo desenvolvida.</p>
        </div>
      </div>
    </div>
  );
}
