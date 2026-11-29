import { useState } from "react";

export default function AuthorPanel({ authors, onCreateAuthor, onDeleteAuthor }) {
  const [name, setName] = useState("");
  const [born, setBorn] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [busyAuthorId, setBusyAuthorId] = useState(null);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const payload = {
      name,
      born: born.trim() === "" ? null : Number(born),
    };

    try {
      await onCreateAuthor(payload);
      setName("");
      setBorn("");
    } catch (err) {
      const detailText =
        Array.isArray(err.details) && err.details.length > 0
          ? `${err.message}: ${err.details.join(" • ")}`
          : err.message || "Failed to add author";
      setError(detailText);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(authorId) {
    setError("");
    setBusyAuthorId(authorId);
    try {
      await onDeleteAuthor(authorId);
    } catch (err) {
      setError(err.message || "Failed to delete author");
    } finally {
      setBusyAuthorId(null);
    }
  }

  return (
    <section className="author-panel">
      <h2>Authors ({authors.length})</h2>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <form className="author-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="author-name">Author Name</label>
          <input
            id="author-name"
            type="text"
            placeholder="e.g. Isaac Asimov"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="form-group author-born-group">
          <label htmlFor="author-born">Birth Year (optional)</label>
          <input
            id="author-born"
            type="number"
            placeholder="e.g. 1920"
            value={born}
            onChange={(e) => setBorn(e.target.value)}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? "Adding..." : "Add Author"}
          </button>
        </div>
      </form>

      {authors.length === 0 ? (
        <p className="status-message">No authors yet. Add one above.</p>
      ) : (
        <div className="author-chips">
          {authors.map((author) => (
            <div key={author.id} className="author-chip">
              <span>
                <strong>{author.name}</strong>
                {author.born ? ` (b. ${author.born})` : ""}
              </span>
              <button
                type="button"
                className="author-chip-delete"
                onClick={() => handleDelete(author.id)}
                disabled={busyAuthorId === author.id}
                title={`Delete ${author.name}`}
              >
                {busyAuthorId === author.id ? "..." : "×"}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}