import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../AuthContext.jsx";
import {
  createBook,
  deleteBook,
  fetchBooks,
  fetchStats,
  patchBook,
  updateBook,
} from "../api/books.js";
import {
  createAuthor,
  deleteAuthor,
  fetchAuthors,
  updateAuthor,
} from "../api/authors.js";
import StatsPanel from "../components/StatsPanel.jsx";
import AuthorPanel from "../components/AuthorPanel.jsx";
import FilterBar from "../components/FilterBar.jsx";
import BookForm from "../components/BookForm.jsx";
import BookList from "../components/BookList.jsx";

const DEFAULT_FILTERS = {
  q: "",
  genre: "all",
  read: "all",
  author: "all",
  tag: "",
  sort: "createdAt",
  order: "asc",
  limit: 6,
  page: 1,
};

export default function BooksPage() {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === "admin";

  const [books, setBooks] = useState([]);
  const [totalBooks, setTotalBooks] = useState(0);
  const [authors, setAuthors] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const [loadingBooks, setLoadingBooks] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [listError, setListError] = useState("");
  const [actionError, setActionError] = useState("");

  const [editingBook, setEditingBook] = useState(null);
  const [busyBookId, setBusyBookId] = useState(null);

  const loadStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const data = await fetchStats();
      setStats(data);
    } catch {
      // Keep previous stats if stats refresh fails
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const loadAuthors = useCallback(async () => {
    try {
      const data = await fetchAuthors();
      setAuthors(Array.isArray(data) ? data : []);
    } catch {
      // Keep previous authors list if refresh fails
    }
  }, []);

  const reloadCurrentList = useCallback(async () => {
    const { books: fetchedBooks, totalCount } = await fetchBooks(filters);
    setBooks(fetchedBooks);
    setTotalBooks(totalCount);
    setListError("");
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingBooks(true);
    setListError("");

    fetchBooks(filters, controller.signal)
      .then(({ books: fetchedBooks, totalCount }) => {
        setBooks(fetchedBooks);
        setTotalBooks(totalCount);
        setLoadingBooks(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") {
          return;
        }
        setListError(err.message || "Could not load books");
        setLoadingBooks(false);
      });

    return () => {
      controller.abort();
    };
  }, [filters]);

  useEffect(() => {
    loadStats();
    loadAuthors();
  }, [loadStats, loadAuthors]);

  function handleFilterChange(field, value) {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
      page: field === "page" ? value : 1,
    }));
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  async function handleCreateAuthor(payload) {
    await createAuthor(payload);
    await loadAuthors();
  }

  async function handleUpdateAuthor(authorId, payload) {
    await updateAuthor(authorId, payload);
    await Promise.all([loadAuthors(), reloadCurrentList()]);
  }

  async function handleDeleteAuthor(authorId) {
    await deleteAuthor(authorId);
    if (filters.author === authorId) {
      setFilters((prev) => ({ ...prev, author: "all", page: 1 }));
    }
    await loadAuthors();
  }

  async function handleFormSubmit(payload) {
    setActionError("");
    if (editingBook) {
      await updateBook(editingBook.id, payload);
      setEditingBook(null);
    } else {
      await createBook(payload);
    }
    await Promise.all([reloadCurrentList(), loadStats()]);
  }

  async function handleToggleRead(book) {
    setActionError("");
    setBusyBookId(book.id);
    const nextRead = !book.read;
    const nextRating = nextRead ? book.rating : null;

    try {
      await patchBook(book.id, {
        read: nextRead,
        rating: nextRating,
      });
      await Promise.all([reloadCurrentList(), loadStats()]);
    } catch (err) {
      setActionError(err.message || "Failed to update read status");
    } finally {
      setBusyBookId(null);
    }
  }

  async function handleRateBook(book, ratingValue) {
    setActionError("");
    setBusyBookId(book.id);
    const nextRating = ratingValue === "" ? null : Number(ratingValue);

    try {
      await patchBook(book.id, {
        rating: nextRating,
      });
      await Promise.all([reloadCurrentList(), loadStats()]);
    } catch (err) {
      setActionError(err.message || "Failed to update rating");
    } finally {
      setBusyBookId(null);
    }
  }

  async function handleDeleteBook(id) {
    setActionError("");
    setBusyBookId(id);

    try {
      await deleteBook(id);
      if (editingBook && editingBook.id === id) {
        setEditingBook(null);
      }
      if (books.length === 1 && filters.page > 1) {
        setFilters((prev) => ({ ...prev, page: prev.page - 1 }));
        await loadStats();
      } else {
        await Promise.all([reloadCurrentList(), loadStats()]);
      }
    } catch (err) {
      setActionError(err.message || "Failed to delete book");
    } finally {
      setBusyBookId(null);
    }
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-header-top">
          <div>
            <h1>Reading List</h1>
            <p className="subtitle">
              Track your books, manage authors, filter by tags or genre, and rate what you have read.
            </p>
          </div>

          {user && (
            <div className="session-bar">
              <div className="session-user">
                <span className="session-email">{user.email}</span>
                <span className={`role-badge role-${user.role}`}>{user.role}</span>
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={logout}
              >
                Log Out
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="app-main">
        <StatsPanel stats={stats} loading={loadingStats} />

        <AuthorPanel
          authors={authors}
          isAdmin={isAdmin}
          onCreateAuthor={handleCreateAuthor}
          onUpdateAuthor={handleUpdateAuthor}
          onDeleteAuthor={handleDeleteAuthor}
        />

        <BookForm
          key={editingBook ? `edit-${editingBook.id}` : "create-new"}
          authors={authors}
          editingBook={editingBook}
          onSubmit={handleFormSubmit}
          onCancelEdit={() => setEditingBook(null)}
        />

        {actionError && (
          <div className="error-banner" role="alert">
            {actionError}
          </div>
        )}

        <FilterBar
          filters={filters}
          authors={authors}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
        />

        <BookList
          books={books}
          totalBooks={totalBooks}
          page={filters.page}
          limit={filters.limit}
          loading={loadingBooks}
          error={listError}
          busyBookId={busyBookId}
          onToggleRead={handleToggleRead}
          onRateBook={handleRateBook}
          onEditBook={(book) => setEditingBook(book)}
          onDeleteBook={handleDeleteBook}
          onSelectTag={(tag) => handleFilterChange("tag", tag)}
        />
      </main>
    </div>
  );
}