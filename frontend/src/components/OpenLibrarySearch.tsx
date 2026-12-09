import { useState } from 'react';

type OpenLibraryDoc = {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  subject?: string[];
  cover_i?: number;
};

export type BookLookupResult = {
  title: string;
  author: string;
  category: string;
  year: number;
};

type OpenLibrarySearchProps = {
  query: string;
  onQueryChange: (query: string) => void;
  onSelect: (book: BookLookupResult) => void;
};

export function OpenLibrarySearch({
  query,
  onQueryChange,
  onSelect,
}: OpenLibrarySearchProps) {
  const [results, setResults] = useState<OpenLibraryDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function searchBooks() {
    if (!query.trim()) {
      setError('Digite um título ou ISBN para buscar.');
      setResults([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(query.trim())}&limit=5`,
      );
      if (!response.ok) {
        throw new Error(`Open Library respondeu com HTTP ${response.status}.`);
      }

      const data = (await response.json()) as { docs?: OpenLibraryDoc[] };
      const foundBooks = data.docs ?? [];
      setResults(foundBooks);
      if (foundBooks.length === 0) {
        setError('Nenhum livro encontrado na Open Library.');
      }
    } catch (requestError) {
      setResults([]);
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Não foi possível consultar a Open Library.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="openlibrary-search">
      <div className="openlibrary-search-controls">
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Buscar título ou ISBN na Open Library"
        />
        <button
          type="button"
          className="cancel"
          onClick={searchBooks}
          disabled={loading}
        >
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </div>
      {error && (
        <p className="openlibrary-error" role="status">
          {error}
        </p>
      )}
      {results.length > 0 && (
        <div className="openlibrary-results">
          {results.map((book) => (
            <button
              type="button"
              className="openlibrary-result"
              key={book.key}
              onClick={() =>
                onSelect({
                  title: book.title,
                  author: book.author_name?.[0] ?? 'Autor desconhecido',
                  category: book.subject?.[0] ?? 'Geral',
                  year: book.first_publish_year ?? 2026,
                })
              }
            >
              {book.cover_i && (
                <img
                  src={`https://covers.openlibrary.org/b/id/${book.cover_i}-S.jpg`}
                  alt=""
                />
              )}
              <span>
                <strong>{book.title}</strong>
                <small>
                  {book.author_name?.[0] ?? 'Autor desconhecido'}
                  {book.first_publish_year
                    ? ` · ${book.first_publish_year}`
                    : ''}
                </small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
