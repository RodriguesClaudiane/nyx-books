export type Book = {
  id: number;
  title: string;
  author: string;
  category: string;
  year: number;
  total: number;
  available: number;
};

export type Loan = {
  id: number;
  bookId: number;
  borrower: string;
  loanDate: string;
  dueDate: string;
  status: 'Emprestado' | 'Atrasado' | 'Devolvido';
  returnDate?: string;
  book?: {
    id: number;
    title: string;
    author: string;
    category: string;
  };
};

export type PaginatedResponse<T> = {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type SummaryResponse = {
  books: {
    titles: number;
    copies: number;
    availableCopies: number;
    borrowedCopies: number;
  };
  loans: {
    active: number;
    overdue: number;
    returned: number;
  };
  categories: {
    category: string;
    titles: number;
    copies: number;
  }[];
  generatedAt: string;
};

export type HealthResponse = {
  status: 'ok' | 'error';
  api: 'up';
  database: 'up' | 'down';
  databaseLatencyMs: number;
  uptimeSeconds: number;
  timestamp: string;
};
