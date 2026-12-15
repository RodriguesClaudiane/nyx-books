import { RotateCcw } from 'lucide-react';
import { BookCover } from '../components/BookCover';
import { PageHeading } from '../components/PageHeading';
import { Status } from '../components/Status';
import { formatDate } from '../date';
import type { Loan } from '../types';

type LoansPageProps = {
  loans: Loan[];
  bookName: (id: number) => string;
  bookAuthor: (id: number) => string | undefined;
  onReturnLoan: (id: number) => void;
  onNewLoan: () => void;
};

export function LoansPage({
  loans,
  bookName,
  bookAuthor,
  onReturnLoan,
  onNewLoan,
}: LoansPageProps) {
  const activeLoans = loans.filter((loan) => loan.status !== 'Devolvido');
  const returnedLoans = loans.filter((loan) => loan.status === 'Devolvido');

  return (
    <PageHeading
      title="Empréstimos"
      description="Gerencie empréstimos, registre devoluções e consulte o histórico."
      action="Novo empréstimo"
      onAction={onNewLoan}
    >
      <div className="table-panel">
        <div className="table-head loan-table-head">
          <span>Livro</span>
          <span>Solicitante</span>
          <span>Empréstimo</span>
          <span>Devolução prevista</span>
          <span>Status</span>
          <span>Ação</span>
        </div>
        {activeLoans.map((loan) => (
          <div className="table-row loan-table-row" key={loan.id}>
            <div className="book-cell">
              <BookCover
                title={bookName(loan.bookId)}
                author={bookAuthor(loan.bookId)}
              />
              <b>{bookName(loan.bookId)}</b>
            </div>
            <span>{loan.borrower}</span>
            <span>{formatDate(loan.loanDate)}</span>
            <span>{formatDate(loan.dueDate)}</span>
            <Status status={loan.status} />
            <button
              className="return-btn"
              onClick={() => onReturnLoan(loan.id)}
            >
              <RotateCcw size={15} /> Devolver
            </button>
          </div>
        ))}
        {activeLoans.length === 0 && (
          <p className="history-item">Nenhum empréstimo em aberto.</p>
        )}
        {returnedLoans.length > 0 && (
          <div className="history">
            <h3>Histórico de devolvidos</h3>
            {returnedLoans.map((loan) => (
              <div className="history-item" key={loan.id}>
                <span>
                  {bookName(loan.bookId)} — {loan.borrower}
                </span>
                <Status status={loan.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </PageHeading>
  );
}
