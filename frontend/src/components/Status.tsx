import type { Loan } from '../types';

export function Status({ status }: { status: Loan['status'] }) {
  const className =
    status === 'Emprestado'
      ? 'borrowed'
      : status === 'Atrasado'
        ? 'late'
        : 'returned';

  return <span className={`status ${className}`}>{status}</span>;
}
