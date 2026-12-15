import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Book, Loan } from '../types';

export type BookInput = Omit<Book, 'id' | 'available'>;

export type LoanInput = {
  bookId: number;
  borrower: string;
  dueDate: string;
};

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function useLibraryData(search: string) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(
      async () => {
        setLoading(true);
        setError(null);
        try {
          const [bookResults, loanResults] = await Promise.allSettled([
            api.getBooks(search, controller.signal),
            api.getLoans(search, controller.signal),
          ]);
          if (controller.signal.aborted) return;

          const errors: string[] = [];
          if (bookResults.status === 'fulfilled') {
            setBooks(bookResults.value);
          } else if (
            !(
              bookResults.reason instanceof DOMException &&
              bookResults.reason.name === 'AbortError'
            )
          ) {
            errors.push(
              errorMessage(bookResults.reason, 'Falha ao carregar livros.'),
            );
          }

          if (loanResults.status === 'fulfilled') {
            setLoans(loanResults.value);
          } else if (
            !(
              loanResults.reason instanceof DOMException &&
              loanResults.reason.name === 'AbortError'
            )
          ) {
            errors.push(
              errorMessage(
                loanResults.reason,
                'Falha ao carregar empréstimos.',
              ),
            );
          }

          if (errors.length) setError([...new Set(errors)].join(' '));
        } finally {
          if (!controller.signal.aborted) setLoading(false);
        }
      },
      search.trim() ? 250 : 0,
    );

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [search, reloadKey]);

  async function saveBook(book: BookInput, id: number | null) {
    setError(null);
    try {
      if (id === null) {
        await api.createBook(book);
      } else {
        await api.updateBook(id, book);
      }
      setReloadKey((key) => key + 1);
      return true;
    } catch (requestError) {
      setError(errorMessage(requestError, 'Não foi possível salvar o livro.'));
      return false;
    }
  }

  async function createLoan(loan: LoanInput) {
    setError(null);
    try {
      await api.createLoan(loan);
      setReloadKey((key) => key + 1);
      return true;
    } catch (requestError) {
      setError(
        errorMessage(
          requestError,
          'Não foi possível registrar o empréstimo.',
        ),
      );
      return false;
    }
  }

  async function returnLoan(id: number) {
    setError(null);
    try {
      await api.returnLoan(id);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setError(
        errorMessage(
          requestError,
          'Não foi possível registrar a devolução.',
        ),
      );
    }
  }

  async function deleteBook(id: number) {
    setError(null);
    try {
      await api.deleteBook(id);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setError(errorMessage(requestError, 'Não foi possível excluir o livro.'));
    }
  }

  return {
    books,
    loans,
    loading,
    error,
    saveBook,
    createLoan,
    returnLoan,
    deleteBook,
  };
}
