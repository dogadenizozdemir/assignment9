import { useCallback, useEffect, useState } from "react";
import {
  createBook,
  deleteBook,
  fetchBooks,
  fetchStats,
  patchBook,
  updateBook,
} from "./api/books.js";
import StatsPanel from "./components/StatsPanel.jsx";
import FilterBar from "./components/FilterBar.jsx";
import BookForm from "./components/BookForm.jsx";
import BookList from "./components/BookList.jsx";
import "./App.css";

const DEFAULT_FILTERS = {
  q: "",
  genre: "all",
  read: "all",
  sort: "id",
  order: "asc",
};

export default function App() {
  const [books, setBooks] = useState([]);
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

  const reloadCurrentList = useCallback(async () => {
    const data = await fetchBooks(filters);
    setBooks([...data]);
    setListError("");
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingBooks(true);
    setListError("");

    fetchBooks(filters, controller.signal)
      .then((data) => {
        setBooks([...data]);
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
  }, [loadStats]);

  function handleFilterChange(field, value) {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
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
      await Promise.all([reloadCurrentList(), loadStats()]);
    } catch (err) {
      setActionError(err.message || "Failed to delete book");
    } finally {
      setBusyBookId(null);
    }
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Reading List</h1>
        <p className="subtitle">
          Track your books, filter by genre or status, and rate what you have read.
        </p>
      </header>

      <main className="app-main">
        <StatsPanel stats={stats} loading={loadingStats} />

        <BookForm
          key={editingBook ? `edit-${editingBook.id}` : "create-new"}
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
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
        />

        <BookList
          books={books}
          loading={loadingBooks}
          error={listError}
          busyBookId={busyBookId}
          onToggleRead={handleToggleRead}
          onRateBook={handleRateBook}
          onEditBook={(book) => setEditingBook(book)}
          onDeleteBook={handleDeleteBook}
        />
      </main>
    </div>
  );
}