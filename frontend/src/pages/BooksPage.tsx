import { Pencil, Trash2 } from 'lucide-react';
import { BookCover } from '../components/BookCover';
import { PageHeading } from '../components/PageHeading';
import type { Book } from '../types';

type BooksPageProps = {
  books: Book[];
  onAddBook: () => void;
  onEditBook: (book: Book) => void;
  onDeleteBook: (id: number) => void;
};

export function BooksPage({
  books,
  onAddBook,
  onEditBook,
  onDeleteBook,
}: BooksPageProps) {
  return (
    <PageHeading
      title="Acervo de Livros"
      description="Consulte e gerencie os livros da biblioteca."
      action="Cadastrar Livro"
      onAction={onAddBook}
    >
      <div className="table-panel">
        <div className="table-head">
          <span>Livro</span>
          <span>Categoria</span>
          <span>Disponibilidade</span>
          <span>Exemplares</span>
          <span>Ações</span>
        </div>
        {books.map((book) => (
          <div className="table-row" key={book.id}>
            <div className="book-cell">
              <BookCover title={book.title} author={book.author} />
              <div>
                <b>{book.title}</b>
                <small>
                  {book.author} · {book.year}
                </small>
              </div>
            </div>
            <span className="category">{book.category}</span>
            <span
              className={`availability ${book.available ? 'available' : 'none'}`}
            >
              {book.available ? 'Disponível' : 'Indisponível'}
            </span>
            <span>
              {book.available} / {book.total}
            </span>
            <span className="actions">
              <button title="Editar" onClick={() => onEditBook(book)}>
                <Pencil size={16} />
              </button>
              <button title="Excluir" onClick={() => onDeleteBook(book.id)}>
                <Trash2 size={16} />
              </button>
            </span>
          </div>
        ))}
      </div>
    </PageHeading>
  );
}
