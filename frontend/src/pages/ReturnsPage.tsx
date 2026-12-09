import { RotateCcw } from 'lucide-react';
import { BookCover } from '../components/BookCover';
import { PageHeading } from '../components/PageHeading';
import { Status } from '../components/Status';
import { formatDate } from '../date';
import type { Loan } from '../types';

type ReturnsPageProps = {
  loans: Loan[];
  bookName: (id: number) => string;
  bookAuthor: (id: number) => string | undefined;
  onReturnLoan: (id: number) => void;
  onNavigate: (page: string) => void;
};

export function ReturnsPage({
  loans,
  bookName,
  bookAuthor,
  onReturnLoan,
  onNavigate,
}: ReturnsPageProps) {
  const activeLoans = loans.filter((loan) => loan.status !== 'Devolvido');
  const returnedLoans = loans.filter((loan) => loan.status === 'Devolvido');

  return (
    <PageHeading
      title="Devoluções"
      description="Registre devoluções e consulte o histórico."
      action="Ver empréstimos"
      onAction={() => onNavigate('loans')}
    >
      <div className="table-panel">
        <div className="table-head loan-table-head">
          <span>Livro</span>
          <span>Solicitante</span>
          <span>Empréstimo</span>
          <span>Devolução prevista</span>
          <span>Devolver</span>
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
            <button
              className="return-btn"
              onClick={() => onReturnLoan(loan.id)}
            >
              <RotateCcw size={15} /> Devolver
            </button>
          </div>
        ))}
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
