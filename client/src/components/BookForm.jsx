import { useState } from "react";

const GENRES = [
  { value: "fiction", label: "Fiction" },
  { value: "non-fiction", label: "Non-Fiction" },
  { value: "science", label: "Science" },
  { value: "history", label: "History" },
  { value: "fantasy", label: "Fantasy" },
  { value: "other", label: "Other" },
];

const INITIAL_FORM = {
  title: "",
  author: "",
  year: "",
  genre: "fiction",
  read: false,
  rating: "",
};

function getAuthorId(authorField) {
  if (!authorField) return "";
  if (typeof authorField === "object") return authorField.id || "";
  return String(authorField);
}

export default function BookForm({ authors, editingBook, onSubmit, onCancelEdit }) {
  const [formData, setFormData] = useState(() =>
    editingBook
      ? {
          title: editingBook.title,
          author: getAuthorId(editingBook.author),
          year: String(editingBook.year),
          genre: editingBook.genre,
          read: editingBook.read,
          rating: editingBook.rating !== null ? String(editingBook.rating) : "",
        }
      : INITIAL_FORM
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox") {
      setFormData((prev) => ({
        ...prev,
        [name]: checked,
        rating: checked ? prev.rating : "",
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const parsedYear = formData.year.trim() === "" ? "" : Number(formData.year);
    const payload = {
      title: formData.title,
      author: formData.author,
      year: parsedYear,
      genre: formData.genre,
      read: formData.read,
      rating:
        formData.read && formData.rating !== "" ? Number(formData.rating) : null,
    };

    try {
      await onSubmit(payload);
      if (!editingBook) {
        setFormData(INITIAL_FORM);
      }
    } catch (err) {
      const detailText =
        Array.isArray(err.details) && err.details.length > 0
          ? `${err.message}: ${err.details.join(" • ")}`
          : err.message || "Failed to save book";
      setError(detailText);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="book-form-section">
      <h2>{editingBook ? `Edit Book: ${editingBook.title}` : "Add a New Book"}</h2>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <form className="book-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="book-title">Title</label>
            <input
              id="book-title"
              name="title"
              type="text"
              placeholder="e.g. Neuromancer"
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="book-author">Author</label>
            <select
              id="book-author"
              name="author"
              value={formData.author}
              onChange={handleChange}
            >
              <option value="">Select an author...</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="book-year">Publication Year</label>
            <input
              id="book-year"
              name="year"
              type="number"
              placeholder="e.g. 1984"
              value={formData.year}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="book-genre">Genre</label>
            <select
              id="book-genre"
              name="genre"
              value={formData.genre}
              onChange={handleChange}
            >
              {GENRES.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row form-row-inline">
          <label className="checkbox-label" htmlFor="book-read">
            <input
              id="book-read"
              name="read"
              type="checkbox"
              checked={formData.read}
              onChange={handleChange}
            />
            <span>I have read this book</span>
          </label>

          <div className="form-group rating-group">
            <label htmlFor="book-rating">Rating (1–5)</label>
            <select
              id="book-rating"
              name="rating"
              value={formData.rating}
              onChange={handleChange}
              disabled={!formData.read}
            >
              <option value="">No rating</option>
              <option value="1">1 - Poor</option>
              <option value="2">2 - Fair</option>
              <option value="3">3 - Good</option>
              <option value="4">4 - Great</option>
              <option value="5">5 - Masterpiece</option>
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting
              ? "Saving..."
              : editingBook
                ? "Save Changes"
                : "Add Book"}
          </button>

          {editingBook && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onCancelEdit}
              disabled={submitting}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}