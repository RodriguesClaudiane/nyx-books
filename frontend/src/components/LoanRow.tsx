import { BookCover } from './BookCover';
import type { Loan } from '../types';
import { formatDate } from '../date';
import { Status } from './Status';

export function LoanRow({
  loan,
  title,
  author,
}: {
  loan: Loan;
  title: string;
  author?: string;
}) {
  return (
    <div className="loan-row">
      <BookCover className="tiny-cover" title={title} author={author} />
      <span className="loan-title">{title}</span>
      <span className="loan-person">{loan.borrower}</span>
      <span className="loan-date">{formatDate(loan.loanDate)}</span>
      <Status status={loan.status} />
    </div>
  );
}
