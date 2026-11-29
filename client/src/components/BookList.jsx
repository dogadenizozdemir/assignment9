export default function BookList({
  books,
  totalBooks,
  page,
  limit,
  loading,
  error,
  busyBookId,
  onToggleRead,
  onRateBook,
  onEditBook,
  onDeleteBook,
  onSelectTag,
  onPageChange,
  onLimitChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalBooks / limit));

  if (loading) {
    return (
      <section className="book-list-section">
        <h2>Books</h2>
        <p className="status-message">Loading books...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="book-list-section">
        <h2>Books</h2>
        <div className="error-banner" role="alert">
          {error}
        </div>
      </section>
    );
  }

  if (books.length === 0) {
    return (
      <section className="book-list-section">
        <h2>Books</h2>
        <p className="status-message">
          No books match your current search or filters.
        </p>
      </section>
    );
  }

  return (
    <section className="book-list-section">
      <div className="book-list-header">
        <h2>
          Books (Showing {books.length} of {totalBooks})
        </h2>

        <div className="page-size-control">
          <label htmlFor="page-limit-select">Per page:</label>
          <select
            id="page-limit-select"
            value={String(limit)}
            onChange={(e) => onLimitChange(Number(e.target.value))}
          >
            <option value="3">3</option>
            <option value="6">6</option>
            <option value="12">12</option>
            <option value="24">24</option>
          </select>
        </div>
      </div>

      <div className="book-grid">
        {books.map((book) => {
          const isBusy = busyBookId === book.id;
          const authorName =
            typeof book.author === "object" && book.author !== null
              ? book.author.name
              : "Unknown Author";

          return (
            <article key={book.id} className="book-card">
              <div className="book-card-header">
                <div>
                  <h3 className="book-title">{book.title}</h3>
                  <p className="book-meta">
                    {authorName} · {book.year}
                  </p>
                </div>
                <span className="genre-tag">{book.genre}</span>
              </div>

              {Array.isArray(book.tags) && book.tags.length > 0 && (
                <div className="book-tags">
                  {book.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="tag-pill"
                      onClick={() => onSelectTag(tag)}
                      title={`Filter by #${tag}`}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              )}

              <div className="book-controls">
                <button
                  type="button"
                  className={book.read ? "status-pill read" : "status-pill unread"}
                  onClick={() => onToggleRead(book)}
                  disabled={isBusy}
                >
                  {book.read ? "Read" : "Unread"}
                </button>

                <div className="rating-control">
                  <label htmlFor={`rating-${book.id}`}>Rating:</label>
                  <select
                    id={`rating-${book.id}`}
                    value={book.rating !== null ? String(book.rating) : ""}
                    onChange={(e) => onRateBook(book, e.target.value)}
                    disabled={!book.read || isBusy}
                    title={
                      book.read
                        ? "Set book rating"
                        : "Mark as read before rating"
                    }
                  >
                    <option value="">No rating</option>
                    <option value="1">1 ★</option>
                    <option value="2">2 ★</option>
                    <option value="3">3 ★</option>
                    <option value="4">4 ★</option>
                    <option value="5">5 ★</option>
                  </select>
                </div>
              </div>

              <div className="book-card-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onEditBook(book)}
                  disabled={isBusy}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => onDeleteBook(book.id)}
                  disabled={isBusy}
                >
                  {isBusy ? "Working..." : "Delete"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="pagination-bar">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          ← Previous
        </button>

        <span className="page-info">
          Page <strong>{page}</strong> of <strong>{totalPages}</strong>
        </span>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
        >
          Next →
        </button>
      </div>
    </section>
  );
}