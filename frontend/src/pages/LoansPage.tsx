import { BookCover } from '../components/BookCover';
import { PageHeading } from '../components/PageHeading';
import { Status } from '../components/Status';
import { formatDate } from '../date';
import type { Loan } from '../types';

type LoansPageProps = {
  loans: Loan[];
  bookName: (id: number) => string;
  bookAuthor: (id: number) => string | undefined;
  onNewLoan: () => void;
};

export function LoansPage({
  loans,
  bookName,
  bookAuthor,
  onNewLoan,
}: LoansPageProps) {
  return (
    <PageHeading
      title="Empréstimos"
      description="Acompanhe os livros emprestados e seus prazos."
      action="Novo empréstimo"
      onAction={onNewLoan}
    >
      <div className="table-panel">
        <div className="table-head loan-table-head">
          <span>Livro</span>
          <span>Solicitante</span>
          <span>Data</span>
          <span>Devolução</span>
          <span>Status</span>
        </div>
        {loans
          .filter((loan) => loan.status !== 'Devolvido')
          .map((loan) => (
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
            </div>
          ))}
      </div>
    </PageHeading>
  );
}
