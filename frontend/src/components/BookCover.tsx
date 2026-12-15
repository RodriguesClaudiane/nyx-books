import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';

type BookCoverProps = {
  title: string;
  author?: string;
  className?: string;
  coverUrl?: string;
};

type CoverSearchResult = {
  docs?: { cover_i?: number }[];
};

const knownCovers: Record<string, string> = {
  'o hobbit': 'https://covers.openlibrary.org/b/id/8406786-M.jpg',
  '1984': 'https://covers.openlibrary.org/b/id/7222246-M.jpg',
  'dom casmurro': 'https://covers.openlibrary.org/b/id/8231990-M.jpg',
  duna: 'https://covers.openlibrary.org/b/id/8235116-M.jpg',
  'a biblioteca da meia-noite':
    'https://covers.openlibrary.org/b/id/10523366-M.jpg',
  'o pequeno príncipe': 'https://covers.openlibrary.org/b/id/8231856-M.jpg',
};

const coverLookups = new Map<string, Promise<string | null>>();

function findCover(title: string, author?: string) {
  const knownCover = knownCovers[title.trim().toLocaleLowerCase('pt-BR')];
  if (knownCover) return Promise.resolve(knownCover);

  const key = `${title.trim().toLocaleLowerCase('pt-BR')}|${author?.trim().toLocaleLowerCase('pt-BR') ?? ''}`;
  const existingLookup = coverLookups.get(key);
  if (existingLookup) return existingLookup;

  const params = new URLSearchParams({
    title: title.trim(),
    fields: 'cover_i',
    limit: '1',
  });
  if (author?.trim()) params.set('author', author.trim());

  const lookup = fetch(
    `https://openlibrary.org/search.json?${params.toString()}`,
  )
    .then(async (response) => {
      if (!response.ok) return null;
      const result = (await response.json()) as CoverSearchResult;
      const coverId = result.docs?.[0]?.cover_i;
      return coverId
        ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
        : null;
    })
    .catch(() => null);

  coverLookups.set(key, lookup);
  return lookup;
}

export function BookCover({
  title,
  author,
  className = 'cover',
  coverUrl,
}: BookCoverProps) {
  const [resolvedUrl, setResolvedUrl] = useState(coverUrl);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setResolvedUrl(coverUrl);
    setFailed(false);

    if (!coverUrl) {
      void findCover(title, author).then((url) => {
        if (active) setResolvedUrl(url ?? undefined);
      });
    }

    return () => {
      active = false;
    };
  }, [author, coverUrl, title]);

  return (
    <div className={className} style={{ overflow: 'hidden', padding: 0 }}>
      {resolvedUrl && !failed ? (
        <img
          src={resolvedUrl}
          alt={`Capa de ${title}`}
          onError={() => setFailed(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <BookOpen size={className === 'tiny-cover' ? 17 : undefined} />
      )}
    </div>
  );
}
