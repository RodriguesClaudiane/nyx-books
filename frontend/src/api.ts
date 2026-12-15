import type {
  Book,
  HealthResponse,
  Loan,
  PaginatedResponse,
  SummaryResponse,
} from './types';

type ApiErrorResponse = {
  message?: string | string[];
};

async function request(
  path: string,
  init?: RequestInit,
  acceptedErrorStatuses: number[] = [],
): Promise<Response> {
  const response = await fetch(path, {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok && !acceptedErrorStatuses.includes(response.status)) {
    const body = await response.text();
    if (
      response.status === 500 &&
      !body &&
      response.headers.get('content-type')?.includes('text/plain')
    ) {
      throw new Error(
        'O proxy local não conseguiu acessar a API em http://localhost:9000. Verifique se o backend está em execução.',
      );
    }

    let message = `Erro na API (${response.status})`;

    if (body) {
      try {
        const error = JSON.parse(body) as ApiErrorResponse;
        if (Array.isArray(error.message)) {
          message = error.message.join(', ');
        } else if (error.message) {
          message = error.message;
        }
      } catch {
        message = `${message}: ${body}`;
      }
    }

    throw new Error(message);
  }

  return response;
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await request(path, init);
  return response.json() as Promise<T>;
}

async function getAllPages<T>(
  path: string,
  search: string,
  signal?: AbortSignal,
): Promise<T[]> {
  const results: T[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const params = new URLSearchParams({
      page: String(page),
      limit: '100',
    });
    if (search.trim()) params.set('search', search.trim());

    const result = await requestJson<PaginatedResponse<T>>(
      `${path}?${params.toString()}`,
      { signal },
    );
    results.push(...result.data);
    totalPages = result.meta.totalPages;
    page += 1;
  } while (page <= totalPages);

  return results;
}

export const api = {
  getBooks: (search: string, signal?: AbortSignal) =>
    getAllPages<Book>('/api/books', search, signal),

  createBook: (book: Omit<Book, 'id' | 'available'>) =>
    requestJson<Book>('/api/books', {
      method: 'POST',
      body: JSON.stringify(book),
    }),

  updateBook: (id: number, book: Omit<Book, 'id' | 'available'>) =>
    requestJson<Book>(`/api/books/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(book),
    }),

  deleteBook: async (id: number) => {
    await request(`/api/books/${id}`, { method: 'DELETE' });
  },

  getLoans: (search: string, signal?: AbortSignal) =>
    getAllPages<Loan>('/api/loans', search, signal),

  createLoan: (loan: { bookId: number; borrower: string; dueDate: string }) =>
    requestJson<Loan>('/api/loans', {
      method: 'POST',
      body: JSON.stringify(loan),
    }),

  returnLoan: (id: number) =>
    requestJson<Loan>(`/api/loans/${id}/return`, { method: 'PATCH' }),

  getSummary: () => requestJson<SummaryResponse>('/api/reports/summary'),

  getHealth: async () => {
    const response = await request('/api/health', undefined, [503]);
    return response.json() as Promise<HealthResponse>;
  },
};
