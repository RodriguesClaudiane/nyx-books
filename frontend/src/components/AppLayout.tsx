import {
  BookOpen,
  ChartNoAxesColumn,
  House,
  Menu,
  Moon,
  Repeat2,
  Search,
  Sparkles,
  Sun,
  UsersRound,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';

const navigation = [
  { id: 'dashboard', label: 'Início', icon: House },
  { id: 'books', label: 'Livros', icon: BookOpen },
  { id: 'loans', label: 'Empréstimos', icon: Repeat2 },
  { id: 'developers', label: 'Desenvolvedores', icon: UsersRound },
  { id: 'monitor', label: 'Monitoramento', icon: ChartNoAxesColumn },
];

type AppLayoutProps = {
  page: string;
  dayMode: boolean;
  mobileOpen: boolean;
  search: string;
  loading: boolean;
  error: string | null;
  children: ReactNode;
  onNavigate: (id: string) => void;
  onSearchChange: (value: string) => void;
  onToggleDayMode: () => void;
  onOpenMobile: () => void;
  onCloseMobile: () => void;
};

export function AppLayout({
  page,
  dayMode,
  mobileOpen,
  search,
  loading,
  error,
  children,
  onNavigate,
  onSearchChange,
  onToggleDayMode,
  onOpenMobile,
  onCloseMobile,
}: AppLayoutProps) {
  return (
    <div className={`app-shell ${dayMode ? 'day-mode' : ''}`}>
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <BookOpen size={43} />
          </div>
          <span>
            Nyx<span>Book</span>
          </span>
          <button className="mobile-close" onClick={onCloseMobile}>
            <X />
          </button>
        </div>
        <nav>
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`nav-item ${page === id ? 'active' : ''}`}
            >
              <Icon size={21} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="mini-book">
            <BookOpen size={44} />
            <Sparkles size={14} />
          </div>
          <p>
            Sua biblioteca,
            <br />
            organizada em
            <br />
            um novo capítulo.
          </p>
          <div className="sidebar-line" />
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="hamburger" onClick={onOpenMobile}>
            <Menu />
          </button>
          <div className="searchbox">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Buscar livros, autores..."
            />
          </div>
          <div className="top-right">
            <button
              type="button"
              className="theme-toggle"
              onClick={onToggleDayMode}
              aria-label={
                dayMode ? 'Ativar modo noturno' : 'Ativar modo diurno'
              }
              title={dayMode ? 'Ativar modo noturno' : 'Ativar modo diurno'}
            >
              {dayMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <span className="top-divider" />
            <strong>NyxBook</strong>
          </div>
        </header>

        {error && (
          <p className="api-error" role="alert">
            {error}
          </p>
        )}
        {loading && (
          <p className="api-loading" role="status">
            Carregando dados da biblioteca...
          </p>
        )}
        {children}
        <footer className="project-attribution">
          <p>
            Projeto desenvolvido pelos alunos do{' '}
            <strong>IFPE - Campus Igarassu</strong> para a disciplina de{' '}
            <strong>Administração Avançada de Sistemas Operacionais</strong>.
          </p>
        </footer>
      </main>
    </div>
  );
}
