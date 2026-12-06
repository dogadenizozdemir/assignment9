import { useState } from "react";

export default function AuthorPanel({
  authors,
  isAdmin = false,
  onCreateAuthor,
  onUpdateAuthor,
  onDeleteAuthor,
}) {
  const [name, setName] = useState("");
  const [born, setBorn] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editBorn, setEditBorn] = useState("");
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

  function startEditing(author) {
    setError("");
    setEditingId(author.id);
    setEditName(author.name);
    setEditBorn(author.born !== null && author.born !== undefined ? String(author.born) : "");
  }

  function cancelEditing() {
    setEditingId(null);
    setEditName("");
    setEditBorn("");
  }

  async function handleUpdate(e, authorId) {
    e.preventDefault();
    setError("");
    setBusyAuthorId(authorId);

    const payload = {
      name: editName,
      born: editBorn.trim() === "" ? null : Number(editBorn),
    };

    try {
      await onUpdateAuthor(authorId, payload);
      cancelEditing();
    } catch (err) {
      const detailText =
        Array.isArray(err.details) && err.details.length > 0
          ? `${err.message}: ${err.details.join(" • ")}`
          : err.message || "Failed to update author";
      setError(detailText);
    } finally {
      setBusyAuthorId(null);
    }
  }

  async function handleDelete(authorId) {
    setError("");
    setBusyAuthorId(authorId);
    try {
      await onDeleteAuthor(authorId);
      if (editingId === authorId) {
        cancelEditing();
      }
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
          {authors.map((author) =>
            isAdmin && editingId === author.id ? (
              <form
                key={author.id}
                className="author-chip author-chip-editing"
                onSubmit={(e) => handleUpdate(e, author.id)}
              >
                <input
                  type="text"
                  aria-label="Edit author name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  disabled={busyAuthorId === author.id}
                />
                <input
                  type="number"
                  aria-label="Edit author birth year"
                  placeholder="Year"
                  value={editBorn}
                  onChange={(e) => setEditBorn(e.target.value)}
                  disabled={busyAuthorId === author.id}
                />
                <button
                  type="submit"
                  className="btn-small"
                  disabled={busyAuthorId === author.id}
                >
                  {busyAuthorId === author.id ? "..." : "Save"}
                </button>
                <button
                  type="button"
                  className="btn-small"
                  onClick={cancelEditing}
                  disabled={busyAuthorId === author.id}
                >
                  Cancel
                </button>
              </form>
            ) : (
              <div key={author.id} className="author-chip">
                <span>
                  <strong>{author.name}</strong>
                  {author.born ? ` (b. ${author.born})` : ""}
                </span>
                {isAdmin && (
                  <span className="author-chip-actions">
                    <button
                      type="button"
                      className="author-chip-edit"
                      onClick={() => startEditing(author)}
                      disabled={busyAuthorId === author.id}
                      title={`Edit ${author.name}`}
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      className="author-chip-delete"
                      onClick={() => handleDelete(author.id)}
                      disabled={busyAuthorId === author.id}
                      title={`Delete ${author.name}`}
                    >
                      {busyAuthorId === author.id ? "..." : "×"}
                    </button>
                  </span>
                )}
              </div>
            )
          )}
        </div>
      )}
    </section>
  );
}