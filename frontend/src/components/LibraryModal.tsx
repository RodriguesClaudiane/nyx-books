import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { OpenLibrarySearch, type BookLookupResult } from './OpenLibrarySearch';
import type { Book } from '../types';
import type { BookInput, LoanInput } from '../hooks/useLibraryData';

type LibraryModalProps = {
  type: 'book' | 'loan';
  books: Book[];
  editing: Book | null;
  onClose: () => void;
  onSaveBook: (book: BookInput, id: number | null) => Promise<boolean>;
  onCreateLoan: (loan: LoanInput) => Promise<boolean>;
};

function initialBookForm(book: Book | null): BookInput {
  return {
    title: book?.title ?? '',
    author: book?.author ?? '',
    category: book?.category ?? '',
    year: book?.year ?? 2026,
    total: book?.total ?? 1,
  };
}

export function LibraryModal({
  type,
  books,
  editing,
  onClose,
  onSaveBook,
  onCreateLoan,
}: LibraryModalProps) {
  const [bookForm, setBookForm] = useState(() => initialBookForm(editing));

  useEffect(() => {
    setBookForm(initialBookForm(editing));
  }, [editing]);

  function applyOpenLibraryBook(book: BookLookupResult) {
    setBookForm((current) => ({ ...current, ...book }));
  }

  async function submitBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await onSaveBook(bookForm, editing?.id ?? null)) onClose();
  }

  async function submitLoan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const created = await onCreateLoan({
      bookId: Number(formData.get('bookId')),
      borrower: String(formData.get('borrower')),
      dueDate: String(formData.get('dueDate')),
    });
    if (created) onClose();
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <h2>
            {type === 'book'
              ? editing
                ? 'Editar livro'
                : 'Cadastrar livro'
              : 'Registrar empréstimo'}
          </h2>
          <button onClick={onClose}>
            <X />
          </button>
        </div>
        {type === 'book' ? (
          <form onSubmit={submitBook} className="form-grid">
            <div className="full">
              <OpenLibrarySearch
                query={bookForm.title}
                onQueryChange={(title) =>
                  setBookForm((current) => ({ ...current, title }))
                }
                onSelect={applyOpenLibraryBook}
              />
            </div>
            <label>
              Título
              <input
                name="title"
                value={bookForm.title}
                onChange={(event) =>
                  setBookForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                required
                placeholder="Título do livro"
              />
            </label>
            <label>
              Autor
              <input
                name="author"
                value={bookForm.author}
                onChange={(event) =>
                  setBookForm((current) => ({
                    ...current,
                    author: event.target.value,
                  }))
                }
                required
                placeholder="Nome do autor"
              />
            </label>
            <label>
              Categoria
              <input
                name="category"
                value={bookForm.category}
                onChange={(event) =>
                  setBookForm((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
                required
                placeholder="Ex.: Fantasia"
              />
            </label>
            <label>
              Ano de publicação
              <input
                name="year"
                type="number"
                value={bookForm.year}
                onChange={(event) =>
                  setBookForm((current) => ({
                    ...current,
                    year: Number(event.target.value),
                  }))
                }
                required
              />
            </label>
            <label>
              Quantidade de exemplares
              <input
                name="total"
                type="number"
                min={1}
                value={bookForm.total}
                onChange={(event) =>
                  setBookForm((current) => ({
                    ...current,
                    total: Number(event.target.value),
                  }))
                }
                required
              />
            </label>
            <div className="form-actions">
              <button type="button" className="cancel" onClick={onClose}>
                Cancelar
              </button>
              <button className="primary" type="submit">
                Salvar livro
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={submitLoan} className="form-grid">
            <label className="full">
              Livro
              <select name="bookId" required defaultValue="">
                {books
                  .filter((book) => book.available > 0)
                  .map((book) => (
                    <option value={book.id} key={book.id}>
                      {book.title} ({book.available} disponíveis)
                    </option>
                  ))}
              </select>
            </label>
            <label className="full">
              Nome do solicitante
              <input
                name="borrower"
                required
                placeholder="Nome de quem está pegando emprestado"
              />
            </label>
            <label className="full">
              Data prevista para devolução
              <input name="dueDate" type="date" required />
            </label>
            <div className="form-actions">
              <button type="button" className="cancel" onClick={onClose}>
                Cancelar
              </button>
              <button className="primary" type="submit">
                Confirmar empréstimo
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
