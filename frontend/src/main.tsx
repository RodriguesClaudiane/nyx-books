import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BookOpen, House, Repeat2, RotateCcw, ChartNoAxesColumn, Search, Moon, Sun, Plus, ArrowUpRight, Clock3, ShieldCheck, Menu, X, Trash2, Pencil, LibraryBig, CircleAlert, Sparkles, Loader2 } from 'lucide-react';
import './style.css';

type Book = { id: number; title: string; author: string; category: string; year: number; total: number; available: number; coverUrl?: string };
type Loan = { id: number; bookId: number; borrower: string; loanDate: string; dueDate: string; status: 'Emprestado' | 'Atrasado' | 'Devolvido'; returnDate?: string };
type OpenLibraryDoc = { key: string; title: string; author_name?: string[]; first_publish_year?: number; subject?: string[]; cover_i?: number };

const initialBooks: Book[] = [
  { id: 1, title: 'O Hobbit', author: 'J. R. R. Tolkien', category: 'Fantasia', year: 1937, total: 5, available: 3, coverUrl: 'https://covers.openlibrary.org/b/id/8406786-M.jpg' },
  { id: 2, title: '1984', author: 'George Orwell', category: 'Distopia', year: 1949, total: 4, available: 2, coverUrl: 'https://covers.openlibrary.org/b/id/7222246-M.jpg' },
  { id: 3, title: 'Dom Casmurro', author: 'Machado de Assis', category: 'Romance', year: 1899, total: 3, available: 1, coverUrl: 'https://covers.openlibrary.org/b/id/8231990-M.jpg' },
  { id: 4, title: 'Duna', author: 'Frank Herbert', category: 'Ficção científica', year: 1965, total: 3, available: 3, coverUrl: 'https://covers.openlibrary.org/b/id/8235116-M.jpg' },
  { id: 5, title: 'A Biblioteca da Meia-Noite', author: 'Matt Haig', category: 'Fantasia', year: 2020, total: 2, available: 2, coverUrl: 'https://covers.openlibrary.org/b/id/10523366-M.jpg' },
  { id: 6, title: 'O Pequeno Príncipe', author: 'Antoine de Saint-Exupéry', category: 'Literatura', year: 1943, total: 6, available: 5, coverUrl: 'https://covers.openlibrary.org/b/id/8231856-M.jpg' },
];

const initialLoans: Loan[] = [
  { id: 1, bookId: 1, borrower: 'Pedro Xavier', loanDate: '27/11/2026', dueDate: '11/12/2026', status: 'Emprestado' },
  { id: 2, bookId: 2, borrower: 'Maria Silva', loanDate: '25/11/2026', dueDate: '09/12/2026', status: 'Emprestado' },
  { id: 3, bookId: 3, borrower: 'João Santos', loanDate: '20/11/2026', dueDate: '27/11/2026', status: 'Atrasado' },
  { id: 4, bookId: 4, borrower: 'Ana Costa', loanDate: '15/11/2026', dueDate: '20/11/2026', status: 'Devolvido', returnDate: '20/11/2026' },
];

const nav = [
  { id: 'dashboard', label: 'Início', icon: House },
  { id: 'books', label: 'Livros', icon: BookOpen },
  { id: 'loans', label: 'Empréstimos', icon: Repeat2 },
  { id: 'returns', label: 'Devoluções', icon: RotateCcw },
  { id: 'monitor', label: 'Monitoramento', icon: ChartNoAxesColumn }
];

function App() {
  const [dayMode, setDayMode] = useState(false);
  const [page, setPage] = useState('dashboard');
  const [books, setBooks] = useState(initialBooks);
  const [loans, setLoans] = useState(initialLoans);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<'book' | 'loan' | null>(null);
  const [editing, setEditing] = useState<Book | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Estados do formulário + Open Library Search API
  const [formTitle, setFormTitle] = useState('');
  const [formAuthor, setFormAuthor] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formYear, setFormYear] = useState(2026);
  const [formTotal, setFormTotal] = useState(1);
  const [formCover, setFormCover] = useState('');
  const [apiResults, setApiResults] = useState<OpenLibraryDoc[]>([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const bookName = (id: number) => books.find(b => b.id === id)?.title || 'Livro removido';
  const bookCover = (id: number) => books.find(b => b.id === id)?.coverUrl;

  const filteredBooks = useMemo(() => books.filter(b => `${b.title} ${b.author} ${b.category}`.toLowerCase().includes(search.toLowerCase())), [books, search]);
  const filteredLoans = useMemo(() => loans.filter(l => `${bookName(l.bookId)} ${l.borrower} ${l.status}`.toLowerCase().includes(search.toLowerCase())), [loans, books, search]);

  const go = (id: string) => { setPage(id); setSearch(''); setMobileOpen(false); };

  function openBookModal(book: Book | null) {
    setEditing(book);
    setFormTitle(book?.title || '');
    setFormAuthor(book?.author || '');
    setFormCategory(book?.category || '');
    setFormYear(book?.year || 2026);
    setFormTotal(book?.total || 1);
    setFormCover(book?.coverUrl || '');
    setApiResults([]);
    setApiError('');
    setModal('book');
  }

  async function searchOpenLibrary() {
    if (!formTitle.trim()) {
      setApiError('Digite um título ou ISBN para buscar.');
      return;
    }
    setApiLoading(true);
    setApiError('');
    try {
      const res = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(formTitle)}&limit=5`);
      if (!res.ok) throw new Error('Falha ao consultar Open Library');
      const data = await res.json();
      const docs: OpenLibraryDoc[] = data.docs || [];
      setApiResults(docs);
      if (docs.length === 0) setApiError('Nenhum livro encontrado na Open Library.');
    } catch {
      setApiError('Erro de conexão com a Open Library API.');
    } finally {
      setApiLoading(false);
    }
  }

  function applyApiBook(doc: OpenLibraryDoc) {
    setFormTitle(doc.title || formTitle);
    setFormAuthor(doc.author_name?.[0] || 'Autor desconhecido');
    setFormCategory(doc.subject?.[0] || 'Geral');
    setFormYear(doc.first_publish_year || 2026);
    setFormCover(doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : '');
    setApiResults([]);
  }

  function saveBook(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const payload = {
      title: formTitle.trim(),
      author: formAuthor.trim(),
      category: formCategory.trim(),
      year: Number(formYear),
      total: Number(formTotal),
      coverUrl: formCover.trim() || undefined,
    };
    if (editing) {
      setBooks(old => old.map(b => b.id === editing.id ? { ...b, ...payload, available: Math.min(b.available, payload.total) } : b));
    } else {
      setBooks(old => [{ id: Date.now(), ...payload, available: payload.total }, ...old]);
    }
    setModal(null);
    setEditing(null);
  }

  function createLoan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const bookId = Number(fd.get('bookId'));
    const book = books.find(b => b.id === bookId);
    if (!book || book.available < 1) return;
    setBooks(old => old.map(b => b.id === bookId ? { ...b, available: b.available - 1 } : b));
    setLoans(old => [{ id: Date.now(), bookId, borrower: String(fd.get('borrower')), loanDate: '08/12/2026', dueDate: String(fd.get('dueDate')).split('-').reverse().join('/'), status: 'Emprestado' }, ...old]);
    setModal(null);
  }

  function returnLoan(id: number) {
    const loan = loans.find(l => l.id === id);
    if (!loan || loan.status === 'Devolvido') return;
    setLoans(old => old.map(l => l.id === id ? { ...l, status: 'Devolvido', returnDate: '08/12/2026' } : l));
    setBooks(old => old.map(b => b.id === loan.bookId ? { ...b, available: Math.min(b.total, b.available + 1) } : b));
  }

  return (
    <div className={"app-shell " + (dayMode ? "day-mode" : "")}>
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon"><BookOpen size={43} /></div>
          <span>Nyx<span>Book</span></span>
          <button className="mobile-close" onClick={() => setMobileOpen(false)}><X /></button>
        </div>
        <nav>
          {nav.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => go(id)} className={`nav-item ${page === id ? 'active' : ''}`}>
              <Icon size={21} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="mini-book"><BookOpen size={44} /><Sparkles size={14} /></div>
          <p>Sua biblioteca,<br />organizada em<br />um novo capítulo.</p>
          <div className="sidebar-line" />
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="hamburger" onClick={() => setMobileOpen(true)}><Menu /></button>
          <div className="searchbox"><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar livros, autores..." /></div>
          <div className="top-right">
            <button type="button" className="theme-toggle" onClick={() => setDayMode(mode => !mode)} aria-label={dayMode ? "Ativar modo noturno" : "Ativar modo diurno"} title={dayMode ? "Ativar modo noturno" : "Ativar modo diurno"}>
              {dayMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <span className="top-divider" />
            <strong>NyxBook</strong>
          </div>
        </header>

        {page === 'dashboard' && (
          <>
            <section className="welcome">
              <div>
                <p className="eyebrow">BIBLIOTECA DIGITAL</p>
                <h1>Bem-vindo ao<br /><span>NyxBook</span></h1>
                <p className="subtitle">Gerencie seu acervo de forma simples e eficiente.</p>
              </div>
              <div className="hero-art">
                <div className="orbit o1" /><div className="orbit o2" />
                <div className="book-stack"><div className="book book1" /><div className="book book2" /><div className="book book3" /></div>
                <Sparkles className="spark spark1" /><Sparkles className="spark spark2" />
              </div>
            </section>

            <section className="middle-grid">
              <div className="panel loans-panel">
                <div className="panel-title">
                  <Clock3 /><h3>Últimos Empréstimos</h3>
                  <button className="see-all" onClick={() => go('loans')}>Ver todos <ArrowUpRight size={15} /></button>
                </div>
                <div className="loan-list">
                  {loans.slice(0, 4).map(l => <LoanRow key={l.id} loan={l} title={bookName(l.bookId)} coverUrl={bookCover(l.bookId)} />)}
                </div>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="panel quick-panel">
                <div className="panel-title"><Sparkles /><h3>Acesso Rápido</h3></div>
                <div className="quick-actions">
                  <button onClick={() => openBookModal(null)}><BookOpen /><span>Cadastrar<br />Livro</span></button>
                  <button onClick={() => setModal('loan')}><Repeat2 /><span>Registrar<br />Empréstimo</span></button>
                  <button onClick={() => go('returns')}><RotateCcw /><span>Registrar<br />Devolução</span></button>
                  <button onClick={() => go('monitor')}><ChartNoAxesColumn /><span>Ver<br />Relatórios</span></button>
                </div>
              </div>
              <div className="system-card">
                <div className="shield"><ShieldCheck size={38} /></div>
                <div><h3>Sistema Online</h3><p>Integrado à Open Library API.</p></div>
                <span className="online"><i /> Online</span>
              </div>
            </section>
          </>
        )}

        {page === 'books' && (
          <PageHeading title="Acervo de Livros" description="Consulte e gerencie os livros da biblioteca." action="Cadastrar Livro" onAction={() => openBookModal(null)}>
            <div className="table-panel">
              <div className="table-head"><span>Livro</span><span>Categoria</span><span>Disponibilidade</span><span>Exemplares</span><span>Ações</span></div>
              {filteredBooks.map(b => (
                <div className="table-row" key={b.id}>
                  <div className="book-cell">
                    <BookCover coverUrl={b.coverUrl} title={b.title} />
                    <div><b>{b.title}</b><small>{b.author} · {b.year}</small></div>
                  </div>
                  <span className="category">{b.category}</span>
                  <span className={`availability ${b.available ? 'available' : 'none'}`}>{b.available ? 'Disponível' : 'Indisponível'}</span>
                  <span>{b.available} / {b.total}</span>
                  <span className="actions">
                    <button title="Editar" onClick={() => openBookModal(b)}><Pencil size={16} /></button>
                    <button title="Excluir" onClick={() => setBooks(old => old.filter(x => x.id !== b.id))}><Trash2 size={16} /></button>
                  </span>
                </div>
              ))}
            </div>
          </PageHeading>
        )}

        {page === 'loans' && (
          <PageHeading title="Empréstimos" description="Acompanhe os livros emprestados e seus prazos." action="Novo empréstimo" onAction={() => setModal('loan')}>
            <div className="table-panel">
              <div className="table-head loan-table-head"><span>Livro</span><span>Solicitante</span><span>Data</span><span>Devolução</span><span>Status</span></div>
              {filteredLoans.filter(l => l.status !== 'Devolvido').map(l => (
                <div className="table-row loan-table-row" key={l.id}>
                  <div className="book-cell"><BookCover coverUrl={bookCover(l.bookId)} title={bookName(l.bookId)} /><b>{bookName(l.bookId)}</b></div>
                  <span>{l.borrower}</span><span>{l.loanDate}</span><span>{l.dueDate}</span><Status status={l.status} />
                </div>
              ))}
            </div>
          </PageHeading>
        )}

        {page === 'returns' && (
          <PageHeading title="Devoluções" description="Registre devoluções e consulte o histórico." action="Ver empréstimos" onAction={() => go('loans')}>
            <div className="table-panel">
              <div className="table-head loan-table-head"><span>Livro</span><span>Solicitante</span><span>Empréstimo</span><span>Devolução prevista</span><span>Devolver</span></div>
              {loans.filter(l => l.status !== 'Devolvido').map(l => (
                <div className="table-row loan-table-row" key={l.id}>
                  <div className="book-cell"><BookCover coverUrl={bookCover(l.bookId)} title={bookName(l.bookId)} /><b>{bookName(l.bookId)}</b></div>
                  <span>{l.borrower}</span><span>{l.loanDate}</span><span>{l.dueDate}</span>
                  <button className="return-btn" onClick={() => returnLoan(l.id)}><RotateCcw size={15} /> Devolver</button>
                </div>
              ))}
              {loans.filter(l => l.status === 'Devolvido').length > 0 && (
                <div className="history">
                  <h3>Histórico de devolvidos</h3>
                  {loans.filter(l => l.status === 'Devolvido').map(l => (
                    <div className="history-item" key={l.id}><span>{bookName(l.bookId)} — {l.borrower}</span><Status status={l.status} /></div>
                  ))}
                </div>
              )}
            </div>
          </PageHeading>
        )}

        {page === 'monitor' && (
          <PageHeading title="Monitoramento" description="Visão demonstrativa da saúde do sistema." action="Atualizar" onAction={() => {}}>
            <div className="monitor-grid">
              <div className="monitor-card"><ShieldCheck /><strong>API</strong><span className="healthy">Operacional</span><small>Open Library API</small></div>
              <div className="monitor-card"><LibraryBig /><strong>Banco de dados</strong><span className="healthy">Conectado</span><small>PostgreSQL</small></div>
              <div className="monitor-card"><ChartNoAxesColumn /><strong>Frontend</strong><span className="healthy">Operacional</span><small>React + Vite (Docker)</small></div>
              <div className="panel monitor-note"><CircleAlert /><div><h3>Monitoramento demonstrativo</h3><p>Esta tela é visual. Na etapa de infraestrutura, conectaremos métricas reais do Prometheus e painéis do Grafana.</p></div></div>
            </div>
          </PageHeading>
        )}
      </main>

      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h2>{modal === 'book' ? (editing ? 'Editar livro' : 'Cadastrar livro') : 'Registrar empréstimo'}</h2>
              <button onClick={() => setModal(null)}><X /></button>
            </div>
            {modal === 'book' ? (
              <form onSubmit={saveBook} className="form-grid">
                <label className="full">
                  Título ou ISBN (busque na Open Library)
                  <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                    <input value={formTitle} onChange={e => setFormTitle(e.target.value)} required placeholder="Ex.: Harry Potter ou 9780140328721" style={{ flex: 1 }} />
                    <button type="button" className="primary" onClick={searchOpenLibrary} disabled={apiLoading} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {apiLoading ? <Loader2 size={15} className="spin" /> : <Search size={15} />}
                      Buscar API
                    </button>
                  </div>
                </label>

                {apiError && <p className="full" style={{ color: '#f87171', fontSize: '0.85rem', margin: 0 }}>{apiError}</p>}

                {apiResults.length > 0 && (
                  <div className="full" style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '150px', overflowY: 'auto', padding: '8px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)' }}>
                    <small style={{ opacity: 0.7 }}>Selecione um resultado para preencher:</small>
                    {apiResults.map(doc => (
                      <button
                        key={doc.key}
                        type="button"
                        onClick={() => applyApiBook(doc)}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', textAlign: 'left', padding: '6px 8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'inherit', cursor: 'pointer' }}
                      >
                        {doc.cover_i ? (
                          <img src={`https://covers.openlibrary.org/b/id/${doc.cover_i}-S.jpg`} alt="" style={{ width: 26, height: 38, objectFit: 'cover', borderRadius: 4 }} />
                        ) : (
                          <BookOpen size={20} />
                        )}
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{doc.title}</div>
                          <small style={{ opacity: 0.75 }}>{doc.author_name?.[0] || 'Autor desconhecido'} · {doc.first_publish_year || 's/d'}</small>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                <label>Autor<input value={formAuthor} onChange={e => setFormAuthor(e.target.value)} required placeholder="Nome do autor" /></label>
                <label>Categoria<input value={formCategory} onChange={e => setFormCategory(e.target.value)} required placeholder="Ex.: Fantasia" /></label>
                <label>Ano de publicação<input type="number" value={formYear} onChange={e => setFormYear(Number(e.target.value))} required /></label>
                <label>Quantidade de exemplares<input type="number" min={1} value={formTotal} onChange={e => setFormTotal(Number(e.target.value))} required /></label>
                <label className="full">URL da capa (opcional)<input value={formCover} onChange={e => setFormCover(e.target.value)} placeholder="https://covers.openlibrary.org/..." /></label>

                <div className="form-actions">
                  <button type="button" className="cancel" onClick={() => setModal(null)}>Cancelar</button>
                  <button className="primary" type="submit">Salvar livro</button>
                </div>
              </form>
            ) : (
              <form onSubmit={createLoan} className="form-grid">
                <label className="full">Livro<select name="bookId" required defaultValue="">{books.filter(b => b.available > 0).map(b => <option value={b.id} key={b.id}>{b.title} ({b.available} disponíveis)</option>)}</select></label>
                <label className="full">Nome do solicitante<input name="borrower" required placeholder="Nome de quem está pegando emprestado" /></label>
                <label className="full">Data prevista para devolução<input name="dueDate" type="date" required /></label>
                <div className="form-actions"><button type="button" className="cancel" onClick={() => setModal(null)}>Cancelar</button><button className="primary" type="submit">Confirmar empréstimo</button></div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function BookCover({ coverUrl, title }: { coverUrl?: string; title: string }) {
  const [failed, setFailed] = useState(false);
  if (coverUrl && !failed) {
    return (
      <div className="cover" style={{ overflow: 'hidden', padding: 0 }}>
        <img src={coverUrl} alt={title} onError={() => setFailed(true)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    );
  }
  return <div className="cover"><BookOpen /></div>;
}

function LoanRow({ loan, title, coverUrl }: { loan: Loan; title: string; coverUrl?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="loan-row">
      <div className="tiny-cover" style={{ overflow: 'hidden' }}>
        {coverUrl && !failed ? <img src={coverUrl} alt={title} onError={() => setFailed(true)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <BookOpen size={17} />}
      </div>
      <span className="loan-title">{title}</span>
      <span className="loan-person">{loan.borrower}</span>
      <span className="loan-date">{loan.loanDate}</span>
      <Status status={loan.status} />
    </div>
  );
}

function Status({ status }: { status: Loan['status'] }) {
  return <span className={`status ${status === 'Emprestado' ? 'borrowed' : status === 'Atrasado' ? 'late' : 'returned'}`}>{status}</span>;
}

function PageHeading({ title, description, action, onAction, children }: { title: string; description: string; action: string; onAction: () => void; children: React.ReactNode }) {
  return (
    <section className="page-content">
      <div className="page-heading">
        <div><p className="eyebrow">NYXBOOK / GERENCIAMENTO</p><h1>{title}</h1><p className="subtitle">{description}</p></div>
        <button className="primary" onClick={onAction}><Plus size={17} />{action}</button>
      </div>
      {children}
    </section>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);