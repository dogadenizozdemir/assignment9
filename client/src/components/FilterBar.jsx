const GENRE_OPTIONS = [
  { value: "all", label: "All Genres" },
  { value: "fiction", label: "Fiction" },
  { value: "non-fiction", label: "Non-Fiction" },
  { value: "science", label: "Science" },
  { value: "history", label: "History" },
  { value: "fantasy", label: "Fantasy" },
  { value: "other", label: "Other" },
];

export default function FilterBar({ filters, onFilterChange, onReset }) {
  const hasActiveFilters =
    filters.q !== "" ||
    filters.genre !== "all" ||
    filters.read !== "all" ||
    filters.sort !== "id" ||
    filters.order !== "asc";

  return (
    <section className="filter-bar">
      <div className="filter-group">
        <label htmlFor="search-input">Search</label>
        <input
          id="search-input"
          type="text"
          placeholder="Search by title or author..."
          value={filters.q}
          onChange={(e) => onFilterChange("q", e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label htmlFor="genre-select">Genre</label>
        <select
          id="genre-select"
          value={filters.genre}
          onChange={(e) => onFilterChange("genre", e.target.value)}
        >
          {GENRE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="read-select">Status</label>
        <select
          id="read-select"
          value={filters.read}
          onChange={(e) => onFilterChange("read", e.target.value)}
        >
          <option value="all">All</option>
          <option value="true">Read</option>
          <option value="false">Unread</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="sort-select">Sort By</label>
        <select
          id="sort-select"
          value={filters.sort}
          onChange={(e) => onFilterChange("sort", e.target.value)}
        >
          <option value="id">Default (ID)</option>
          <option value="title">Title</option>
          <option value="author">Author</option>
          <option value="year">Year</option>
          <option value="rating">Rating</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="order-select">Order</label>
        <select
          id="order-select"
          value={filters.order}
          onChange={(e) => onFilterChange("order", e.target.value)}
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>

      {hasActiveFilters && (
        <div className="filter-actions">
          <button type="button" className="btn-secondary" onClick={onReset}>
            Reset Filters
          </button>
        </div>
      )}
    </section>
  );
}