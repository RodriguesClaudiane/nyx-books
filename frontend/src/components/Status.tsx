import { BookOpen, Check, Clock3 } from 'lucide-react';
import type { Loan } from '../types';

export function Status({ status }: { status: Loan['status'] }) {
  const { className, Icon } =
    status === 'Emprestado'
      ? { className: 'borrowed', Icon: BookOpen }
      : status === 'Atrasado'
        ? { className: 'late', Icon: Clock3 }
        : { className: 'returned', Icon: Check };

  return (
    <span className={`status ${className}`}>
      <Icon aria-hidden="true" size={12} />
      {status}
    </span>
  );
}
