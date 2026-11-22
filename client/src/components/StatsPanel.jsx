export default function StatsPanel({ stats, loading }) {
  if (loading && !stats) {
    return (
      <section className="stats-panel">
        <h2>Reading Statistics</h2>
        <p className="muted-text">Loading statistics...</p>
      </section>
    );
  }

  if (!stats) {
    return null;
  }

  const genreEntries = Object.entries(stats.byGenre || {});

  return (
    <section className="stats-panel">
      <h2>Reading Statistics</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Books</span>
          <strong className="stat-value">{stats.total}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Read</span>
          <strong className="stat-value">{stats.read}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Unread</span>
          <strong className="stat-value">{stats.unread}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Average Rating</span>
          <strong className="stat-value">
            {stats.averageRating !== null ? `${stats.averageRating} / 5` : "—"}
          </strong>
        </div>
      </div>

      {genreEntries.length > 0 && (
        <div className="genre-breakdown">
          <span className="genre-heading">By Genre:</span>
          {genreEntries.map(([genre, count]) => (
            <span key={genre} className="genre-badge">
              {genre}: {count}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}