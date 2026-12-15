import {
  ArrowUpRight,
  ChevronRight,
  Clock3,
  BookOpen,
  Repeat2,
  RotateCcw,
  Sparkles,
  ChartNoAxesColumn,
} from "lucide-react";
import { LoanRow } from "../components/LoanRow";
import type { Loan } from "../types";

type DashboardPageProps = {
  loans: Loan[];
  bookName: (id: number) => string;
  bookAuthor: (id: number) => string | undefined;
  onNavigate: (page: string) => void;
  onAddBook: () => void;
  onNewLoan: () => void;
};

export function DashboardPage({
  loans,
  bookName,
  bookAuthor,
  onNavigate,
  onAddBook,
  onNewLoan,
}: DashboardPageProps) {
  return (
    <>
      <section className="welcome">
        <div>
          <p className="eyebrow">BIBLIOTECA DIGITAL</p>
          <h1>
            Bem-vindo ao
            <br />
            <span>IFPE Canmpus Igarassu!</span>
          </h1>
          <p className="subtitle">
            Gerencie seu acervo de forma simples e eficiente.
          </p>
        </div>
        <div className="hero-art">
          <div className="orbit o1" />
          <div className="orbit o2" />
          <div className="book-stack">
            <div className="book book1" />
            <div className="book book2" />
            <div className="book book3" />
          </div>
          <Sparkles className="spark spark1" />
          <Sparkles className="spark spark2" />
        </div>
      </section>

      <section className="dashboard-panels">
        <div className="panel quick-panel">
          <div className="panel-title">
            <Sparkles />
            <h3>Acesso Rápido</h3>
          </div>
          <div className="quick-actions">
            <button onClick={onAddBook}>
              <small>01</small>
              <BookOpen />
              <span>Cadastrar livro</span>
              <ChevronRight />
            </button>
            <button onClick={onNewLoan}>
              <small>02</small>
              <Repeat2 />
              <span>Registrar empréstimo</span>
              <ChevronRight />
            </button>
            <button onClick={() => onNavigate("loans")}>
              <small>03</small>
              <RotateCcw />
              <span>Registrar devolução</span>
              <ChevronRight />
            </button>
            <button onClick={() => onNavigate("monitor")}>
              <small>04</small>
              <ChartNoAxesColumn />
              <span>Ver relatórios</span>
              <ChevronRight />
            </button>
          </div>
        </div>
        <div className="panel loans-panel">
          <div className="panel-title">
            <Clock3 />
            <h3>Últimos Empréstimos</h3>
            <button className="see-all" onClick={() => onNavigate("loans")}>
              Ver todos <ArrowUpRight size={15} />
            </button>
          </div>
          <div className="loan-list-head">
            <span>Livro</span>
            <span>Solicitante</span>
            <span>Data</span>
            <span>Status</span>
          </div>
          <div className="loan-list">
            {loans.slice(0, 4).map((loan) => (
              <LoanRow
                key={loan.id}
                loan={loan}
                title={bookName(loan.bookId)}
                author={bookAuthor(loan.bookId)}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
