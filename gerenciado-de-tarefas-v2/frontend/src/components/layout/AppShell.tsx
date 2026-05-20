import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../stores/authStore";
import { useState } from "react";

const NAV_LINKS = [
  { to: "/app", icon: "home", label: "Início", exact: true },
  { to: "/app/tasks", icon: "assignment", label: "Tarefas" },
  { to: "/app/projects", icon: "folder", label: "Projetos" },
  { to: "/app/hours", icon: "schedule", label: "Horas Trabalhadas" },
  { to: "/app/knowledge", icon: "library_books", label: "Base de Conhecimento" },
  { to: "/app/reports", icon: "bar_chart", label: "Relatórios" },
  { to: "/app/admin", icon: "admin_panel_settings", label: "Administração" },
];

export function AppShell() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  function isActive(to: string, exact = false) {
    if (exact) return location.pathname === to;
    return location.pathname.startsWith(to);
  }

  const sidebarContent = (
    <>
      <div className="mb-10 px-4 pt-4">
        <Link to="/" className="flex items-center gap-2 mb-2 group">
          <span className="material-symbols-outlined text-primary text-3xl group-hover:scale-110 transition-transform">
            hub
          </span>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Task History
          </h1>
        </Link>
        <p className="text-sm font-medium mt-4 truncate" style={{ color: "var(--text-muted)" }}>
          {user?.full_name || user?.email || "Suite de Produtividade"}
        </p>
      </div>

      <nav className="flex-1 space-y-2 px-2">
        {NAV_LINKS.map((link) => {
          const active = isActive(link.to, link.exact);
          return (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 font-medium ${
                active
                  ? "bg-primary/10 text-primary" // Active state
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
              style={active ? { borderLeft: "3px solid var(--primary)", paddingLeft: "13px" } : { borderLeft: "3px solid transparent", paddingLeft: "13px" }}
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={active ? { fontVariationSettings: '"FILL" 1' } : undefined}
              >
                {link.icon}
              </span>
              <span className="text-sm">{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-4 pb-6 pt-6" style={{ borderTop: "1px solid rgba(255, 255, 255, 0.05)" }}>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-white/60 hover:bg-[#ffb4ab]/10 hover:text-[#ffb4ab] font-medium"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
          <span className="text-sm">Sair</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background text-on-background flex overflow-hidden">
      
      {/* Desktop Sidebar */}
      <aside 
        className="hidden md:flex w-[260px] h-screen flex-col flex-shrink-0 z-50 backdrop-blur-md"
        style={{ 
          background: "var(--surface)", 
          borderRight: "1px solid var(--outline)" 
        }}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[100] flex">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <aside 
            className="relative w-[260px] h-full flex flex-col shadow-2xl animate-in slide-in-from-left duration-300"
            style={{ 
              background: "var(--surface)", 
              borderRight: "1px solid var(--outline)" 
            }}
          >
            <div className="absolute top-4 right-4 md:hidden">
                <button onClick={() => setIsMobileMenuOpen(false)} className="w-8 h-8 rounded-full flex items-center justify-center text-white/50 hover:text-white bg-white/5">
                    <span className="material-symbols-outlined px-2">close</span>
                </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col w-full h-screen relative">
        {/* Top Bar for both Mobile & Desktop */}
        <header 
          className="h-16 flex-shrink-0 flex items-center justify-between px-6 z-40 backdrop-blur-md"
          style={{ 
            background: "rgba(19, 19, 19, 0.4)", 
            borderBottom: "1px solid var(--outline)" 
          }}
        >
          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-4">
            <button 
                className="md:hidden text-white/70 hover:text-white"
                onClick={() => setIsMobileMenuOpen(true)}
            >
                <span className="material-symbols-outlined text-2xl">menu</span>
            </button>
            
            {/* Desktop Search (Hidden on Mobile) */}
            <div className="hidden md:flex relative w-[300px]">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-white/50 text-[20px]">
                search
                </span>
                <input
                className="w-full bg-white/5 border border-white/10 rounded-full pl-10 pr-4 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-primary/50 focus:bg-white/10 transition-all font-medium"
                placeholder="Pesquisar em tudo..."
                type="text"
                />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="w-10 h-10 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/5 transition-all relative">
              <span className="material-symbols-outlined text-[20px]">timer</span>
            </button>
            <button className="w-10 h-10 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/5 transition-all relative">
              <span className="material-symbols-outlined text-[20px]">notifications</span>
              <span className="absolute top-2 right-2 w-2 h-2 bg-[#ffb4ab] rounded-full ring-2 ring-[#131313]" />
            </button>
            
            <div className="w-px h-6 bg-white/10 mx-2" />
            
            <div
              className="w-9 h-9 flex items-center justify-center rounded-full font-bold text-sm text-[#131313]"
              style={{ backgroundColor: "var(--primary)" }}
            >
              {(user?.full_name || user?.email || "U")[0].toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 w-full overflow-hidden relative">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
