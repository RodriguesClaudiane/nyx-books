import {
  useEffect,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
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

function normalizeSearch(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase();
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
  const [openLibraryQuery, setOpenLibraryQuery] = useState('');
  const [loanBookQuery, setLoanBookQuery] = useState('');
  const [selectedLoanBookId, setSelectedLoanBookId] = useState<number | null>(
    null,
  );
  const [bookSuggestionsOpen, setBookSuggestionsOpen] = useState(false);
  const [activeBookSuggestion, setActiveBookSuggestion] = useState(-1);
  const [loanBookError, setLoanBookError] = useState('');

  const availableBooks = books.filter((book) => book.available > 0);
  const normalizedBookQuery = normalizeSearch(loanBookQuery.trim());
  const matchingBooks = normalizedBookQuery
    ? availableBooks
        .filter((book) =>
          normalizeSearch(`${book.title} ${book.author}`).includes(
            normalizedBookQuery,
          ),
        )
    : [];
  const bookSuggestions = matchingBooks.slice(0, 10);
  const selectedLoanBook = books.find(
    (book) => book.id === selectedLoanBookId,
  );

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
    if (selectedLoanBookId === null) {
      setLoanBookError('Selecione um livro nos resultados da busca.');
      setBookSuggestionsOpen(true);
      return;
    }

    const formData = new FormData(event.currentTarget);
    const created = await onCreateLoan({
      bookId: selectedLoanBookId,
      borrower: String(formData.get('borrower')),
      dueDate: String(formData.get('dueDate')),
    });
    if (created) onClose();
  }

  function chooseLoanBook(book: Book) {
    setSelectedLoanBookId(book.id);
    setLoanBookQuery(book.title);
    setBookSuggestionsOpen(false);
    setActiveBookSuggestion(-1);
    setLoanBookError('');
  }

  function handleBookSearchKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === 'Escape') {
      setBookSuggestionsOpen(false);
    } else if (event.key === 'ArrowDown' && bookSuggestions.length > 0) {
      event.preventDefault();
      setBookSuggestionsOpen(true);
      setActiveBookSuggestion((active) =>
        Math.min(active + 1, bookSuggestions.length - 1),
      );
    } else if (event.key === 'ArrowUp' && bookSuggestions.length > 0) {
      event.preventDefault();
      setActiveBookSuggestion((active) =>
        active <= 0 ? bookSuggestions.length - 1 : active - 1,
      );
    } else if (
      event.key === 'Enter' &&
      bookSuggestionsOpen &&
      bookSuggestions[activeBookSuggestion]
    ) {
      event.preventDefault();
      chooseLoanBook(bookSuggestions[activeBookSuggestion]);
    }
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
                query={openLibraryQuery}
                onQueryChange={setOpenLibraryQuery}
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
              <div className="loan-book-autocomplete">
                <input
                  type="text"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={bookSuggestionsOpen}
                  aria-controls="loan-book-suggestions"
                  aria-activedescendant={
                    bookSuggestions[activeBookSuggestion]
                      ? `loan-book-option-${bookSuggestions[activeBookSuggestion].id}`
                      : undefined
                  }
                  value={loanBookQuery}
                  onFocus={() => setBookSuggestionsOpen(true)}
                  onBlur={() => setBookSuggestionsOpen(false)}
                  onChange={(event) => {
                    setLoanBookQuery(event.target.value);
                    setSelectedLoanBookId(null);
                    setActiveBookSuggestion(-1);
                    setLoanBookError('');
                    setBookSuggestionsOpen(true);
                  }}
                  onKeyDown={handleBookSearchKeyDown}
                  placeholder="Buscar por título ou autor"
                  autoComplete="off"
                  required
                />
                {bookSuggestionsOpen && (
                  <div
                    className="loan-book-suggestions"
                    id="loan-book-suggestions"
                    role="listbox"
                  >
                    {normalizedBookQuery.length === 0 ? (
                      <p>Digite para buscar entre os livros disponíveis.</p>
                    ) : bookSuggestions.length === 0 ? (
                      <p>Nenhum livro disponível encontrado.</p>
                    ) : (
                      bookSuggestions.map((book, index) => (
                        <div
                          id={`loan-book-option-${book.id}`}
                          key={book.id}
                          className="loan-book-option"
                          role="option"
                          aria-selected={index === activeBookSuggestion}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => chooseLoanBook(book)}
                        >
                          <strong>{book.title}</strong>
                          <span>
                            {book.author} · {book.available} disponíveis
                          </span>
                        </div>
                      ))
                    )}
                    {matchingBooks.length > bookSuggestions.length && (
                      <p>Refine a busca para ver mais resultados.</p>
                    )}
                  </div>
                )}
              </div>
              {selectedLoanBook && (
                <small className="loan-book-selection">
                  {selectedLoanBook.author} · {selectedLoanBook.available}{' '}
                  disponíveis
                </small>
              )}
              {loanBookError && (
                <small className="loan-book-error" role="alert">
                  {loanBookError}
                </small>
              )}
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
