import { Link } from "react-router-dom";
import { APP_NAME, APP_VERSION } from "../config/constants";

export function HomePage() {
  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="brand-mark">
          <span className="brand-icon">H</span>
          <div>
            <strong>{APP_NAME}</strong>
            <span>Domine seu fluxo de trabalho</span>
          </div>
        </div>

        <nav className="landing-nav">
          <a href="#recursos">Recursos</a>
          <a href="#funcionalidades">Funcionalidades</a>
          <a href="#analises">Análises</a>
          <Link className="primary-link-button" to="/login">
            Acessar agora
          </Link>
        </nav>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-glow hero-glow-left" />
          <div className="hero-glow hero-glow-right" />

          <div className="hero-content">
            <div className="hero-badge">
              <span>Versão {APP_VERSION} já disponível</span>
            </div>

            <h1>Seu Histórico de Produtividade Pessoal</h1>
            <p>
              O seu santuário digital para organizar pensamentos, rastrear tempo
              e construir um legado de conhecimento.
            </p>

            <div className="hero-actions">
              <Link className="primary-cta" to="/login">
                Acessar agora
              </Link>
              <a className="secondary-cta" href="#funcionalidades">
                Ver como funciona
              </a>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-frame">
              <div className="hero-screen">
                <div className="hero-topbar">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="hero-layout">
                  <div className="hero-sidebar-graphic">
                    <div className="hero-sidebar-line hero-line-lg" />
                    <div className="hero-sidebar-line" />
                    <div className="hero-sidebar-line" />
                    <div className="hero-sidebar-line" />
                    <div className="hero-sidebar-line hero-line-accent" />
                    <div className="hero-sidebar-line" />
                    <div className="hero-sidebar-line" />
                  </div>
                  <div className="hero-main-graphic">
                    <div className="hero-chart hero-chart-lg" />
                    <div className="hero-chart hero-chart-md" />
                    <div className="hero-chart hero-chart-sm" />
                    <div className="hero-chart hero-chart-md" />
                    <div className="hero-chart hero-chart-lg" />
                  </div>
                </div>
              </div>
              <div className="hero-stand" />
              <div className="hero-base" />
              <div className="hero-keyboard" />
              <div className="hero-mouse" />
            </div>
          </div>
        </section>

        <section className="feature-grid" id="funcionalidades">
          <article className="glass-card feature-card feature-card-wide">
            <div className="feature-icon">▣</div>
            <div className="feature-copy">
              <h2>Organização Diária</h2>
              <p>
                Simplifique sua rotina e retome o controle sobre o seu bem mais
                precioso: o seu tempo.
              </p>
              <ul>
                <li>Rastreamento de status automatizado</li>
                <li>Mapeamento profundo de dependências</li>
              </ul>
            </div>
            <div className="feature-panel">
              <div className="panel-head">
                <span>Sprint Ativo</span>
                <strong>Alta Prioridade</strong>
              </div>
              <div className="task-row task-row-primary">
                <span>Refatorar Camada de API</span>
                <small>4h restando</small>
              </div>
              <div className="task-row">
                <span>Auditoria de Componentes UI</span>
                <small>Concluído</small>
              </div>
            </div>
          </article>

          <article className="glass-card feature-card timer-card">
            <div className="feature-icon">◷</div>
            <h2>Timer de Precisão</h2>
            <p>
              Simplifique sua rotina e retome o controle sobre o seu bem mais
              precioso: o seu tempo.
            </p>
            <div className="timer-display">02:45:12</div>
            <div className="timer-actions">
              <button type="button" className="timer-primary-button">
                Começar agora
              </button>
              <button type="button" className="timer-secondary-button">
                ▣
              </button>
            </div>
          </article>

          <article className="glass-card feature-card knowledge-card">
            <div className="feature-icon feature-icon-green">◎</div>
            <h2>Base de Conhecimento</h2>
            <p>
              Organize referências, aprendizados e decisões em um único lugar,
              com navegação rápida e foco no contexto.
            </p>
            <a href="#analises">Documentação</a>
          </article>

          <article className="glass-card metrics-card" id="analises">
            <div className="metric-block">
              <span>Índice de Eficiência</span>
              <strong>94.2%</strong>
              <div className="meter">
                <i style={{ width: "94%" }} />
              </div>
            </div>
            <div className="metric-block">
              <span>Volume Diário de Tarefas</span>
              <strong>
                42 <small>Média</small>
              </strong>
              <div className="bar-chart" aria-hidden="true">
                <i />
                <i />
                <i />
                <i className="active" />
                <i />
              </div>
            </div>
          </article>
        </section>

        <section className="cta-section">
          <div className="glass-card cta-card">
            <h2>Organize sua jornada</h2>
            <p>
              Simplifique sua rotina e retome o controle sobre o seu bem mais
              precioso: o seu tempo.
            </p>
            <div className="hero-actions">
              <Link className="primary-cta" to="/login">
                Começar agora
              </Link>
              <a className="secondary-cta" href="#recursos">
                Documentação
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer" id="recursos">
        <div>
          <div className="brand-mark footer-brand">
            <span className="brand-icon">H</span>
            <div>
              <strong>{APP_NAME}</strong>
              <span>Seu parceiro pessoal de produtividade e foco.</span>
            </div>
          </div>
        </div>

        <div>
          <h3>Produto</h3>
          <a href="#">Recursos</a>
          <a href="#">Changelog</a>
          <a href="#">Integrações</a>
        </div>

        <div>
          <h3>Empresa</h3>
          <a href="#">Privacidade</a>
          <a href="#">Termos de Uso</a>
          <a href="#">Segurança</a>
        </div>

        <div>
          <h3>Newsletter</h3>
          <form className="newsletter-form">
            <input type="email" placeholder="Endereço de e-mail" />
            <button type="button">→</button>
          </form>
        </div>

        <p className="footer-copy">
          © 2026 Task History Hub. Projetado para sua evolução pessoal.
        </p>
      </footer>
    </div>
  );
}
