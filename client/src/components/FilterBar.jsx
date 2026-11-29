const GENRE_OPTIONS = [
  { value: "all", label: "All Genres" },
  { value: "fiction", label: "Fiction" },
  { value: "non-fiction", label: "Non-Fiction" },
  { value: "science", label: "Science" },
  { value: "history", label: "History" },
  { value: "fantasy", label: "Fantasy" },
  { value: "other", label: "Other" },
];

export default function FilterBar({ filters, authors, onFilterChange, onReset }) {
  const hasActiveFilters =
    filters.q !== "" ||
    filters.genre !== "all" ||
    filters.read !== "all" ||
    filters.author !== "all" ||
    filters.tag !== "" ||
    filters.sort !== "createdAt" ||
    filters.order !== "asc";

  return (
    <section className="filter-bar">
      <div className="filter-group">
        <label htmlFor="search-input">Search Title</label>
        <input
          id="search-input"
          type="text"
          placeholder="Search by title..."
          value={filters.q}
          onChange={(e) => onFilterChange("q", e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label htmlFor="author-select">Author</label>
        <select
          id="author-select"
          value={filters.author}
          onChange={(e) => onFilterChange("author", e.target.value)}
        >
          <option value="all">All Authors</option>
          {authors.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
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
        <label htmlFor="tag-input">Tag</label>
        <input
          id="tag-input"
          type="text"
          placeholder="e.g. sci-fi"
          value={filters.tag}
          onChange={(e) => onFilterChange("tag", e.target.value)}
        />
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
          <option value="createdAt">Date Added</option>
          <option value="title">Title</option>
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