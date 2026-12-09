import { useState } from 'react';
import { AppLayout } from './components/AppLayout';
import { LibraryModal } from './components/LibraryModal';
import { BooksPage } from './pages/BooksPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoansPage } from './pages/LoansPage';
import { MonitorPage } from './pages/MonitorPage';
import { ReturnsPage } from './pages/ReturnsPage';
import { useLibraryData } from './hooks/useLibraryData';
import { useMonitorData } from './hooks/useMonitorData';
import type { Book } from './types';

export default function App() {
  const [dayMode, setDayMode] = useState(false);
  const [page, setPage] = useState('dashboard');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<'book' | 'loan' | null>(null);
  const [editing, setEditing] = useState<Book | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const library = useLibraryData(search);
  const monitor = useMonitorData(page === 'monitor');

  const bookName = (id: number) =>
    library.books.find((book) => book.id === id)?.title ??
    library.loans.find((loan) => loan.bookId === id)?.book?.title ??
    'Livro removido';

  const bookAuthor = (id: number) =>
    library.books.find((book) => book.id === id)?.author ??
    library.loans.find((loan) => loan.bookId === id)?.book?.author;

  function navigate(id: string) {
    setPage(id);
    setSearch('');
    setMobileOpen(false);
  }

  function openBookModal(book: Book | null = null) {
    setEditing(book);
    setModal('book');
  }

  function openLoanModal() {
    setEditing(null);
    setModal('loan');
  }

  const closeModal = () => setModal(null);

  return (
    <AppLayout
      page={page}
      dayMode={dayMode}
      mobileOpen={mobileOpen}
      search={search}
      loading={library.loading}
      error={library.error}
      onNavigate={navigate}
      onSearchChange={setSearch}
      onToggleDayMode={() => setDayMode((mode) => !mode)}
      onOpenMobile={() => setMobileOpen(true)}
      onCloseMobile={() => setMobileOpen(false)}
    >
      {page === 'dashboard' && (
        <DashboardPage
          loans={library.loans}
          bookName={bookName}
          bookAuthor={bookAuthor}
          onNavigate={navigate}
          onAddBook={() => openBookModal()}
          onNewLoan={openLoanModal}
        />
      )}
      {page === 'books' && (
        <BooksPage
          books={library.books}
          onAddBook={() => openBookModal()}
          onEditBook={openBookModal}
          onDeleteBook={library.deleteBook}
        />
      )}
      {page === 'loans' && (
        <LoansPage
          loans={library.loans}
          bookName={bookName}
          bookAuthor={bookAuthor}
          onNewLoan={openLoanModal}
        />
      )}
      {page === 'returns' && (
        <ReturnsPage
          loans={library.loans}
          bookName={bookName}
          bookAuthor={bookAuthor}
          onReturnLoan={library.returnLoan}
          onNavigate={navigate}
        />
      )}
      {page === 'monitor' && (
        <MonitorPage
          health={monitor.health}
          summary={monitor.summary}
          loading={monitor.loading}
          error={monitor.error}
          onRefresh={monitor.refresh}
        />
      )}
      {modal && (
        <LibraryModal
          type={modal}
          books={library.books}
          editing={editing}
          onClose={closeModal}
          onSaveBook={library.saveBook}
          onCreateLoan={library.createLoan}
        />
      )}
    </AppLayout>
  );
}
