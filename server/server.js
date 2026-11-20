import express from "express";
import cors from "cors";
import {
  createBook,
  deleteBook,
  getAllBooks,
  getBookById,
  getStats,
  hasDuplicateBook,
  replaceBook,
  updateBook,
} from "./booksStore.js";
import {
  mergeAndValidatePatch,
  parsePositiveInt,
  validateBookPayload,
  validateBooksQuery,
} from "./validate.js";

const app = express();
const PORT = process.env.PORT || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_ORIGIN,
  })
);

app.use(express.json());

// Return JSON 400 error if incoming JSON body is malformed
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON in request body" });
  }
  next(err);
});

app.get("/api/books", async (req, res) => {
  const { error, data } = validateBooksQuery(req.query);
  if (error) {
    return res.status(400).json({ error });
  }

  const { genre, read, q, sort, order, limit, page } = data;
  let result = await getAllBooks();

  if (genre !== null) {
    result = result.filter((book) => book.genre === genre);
  }

  if (read !== null) {
    result = result.filter((book) => book.read === read);
  }

  if (q !== "") {
    result = result.filter(
      (book) =>
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q)
    );
  }

  const direction = order === "desc" ? -1 : 1;

  result = [...result].sort((a, b) => {
    if (sort === "rating") {
      if (a.rating === null && b.rating === null) return 0;
      if (a.rating === null) return 1;
      if (b.rating === null) return -1;
      return (a.rating - b.rating) * direction;
    }

    if (sort === "title" || sort === "author") {
      return a[sort].localeCompare(b[sort]) * direction;
    }

    return (a[sort] - b[sort]) * direction;
  });

  const startIndex = (page - 1) * limit;
  const paginated = result.slice(startIndex, startIndex + limit);

  return res.status(200).json(paginated);
});

app.get("/api/books/:id", async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Book ID must be a positive integer" });
  }

  const book = await getBookById(id);
  if (!book) {
    return res.status(404).json({ error: "Book not found" });
  }

  return res.status(200).json(book);
});

app.post("/api/books", async (req, res) => {
  const { error, data } = validateBookPayload(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const duplicate = await hasDuplicateBook(data.title, data.author);
  if (duplicate) {
    return res
      .status(409)
      .json({ error: "A book with the same title and author already exists" });
  }

  const created = await createBook(data);
  return res.status(201).location(`/api/books/${created.id}`).json(created);
});

app.put("/api/books/:id", async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Book ID must be a positive integer" });
  }

  const existing = await getBookById(id);
  if (!existing) {
    return res.status(404).json({ error: "Book not found" });
  }

  const { error, data } = validateBookPayload(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const duplicate = await hasDuplicateBook(data.title, data.author, id);
  if (duplicate) {
    return res
      .status(409)
      .json({ error: "A book with the same title and author already exists" });
  }

  const updated = await replaceBook(id, data);
  return res.status(200).json(updated);
});

app.patch("/api/books/:id", async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Book ID must be a positive integer" });
  }

  const existing = await getBookById(id);
  if (!existing) {
    return res.status(404).json({ error: "Book not found" });
  }

  const { error, data } = mergeAndValidatePatch(existing, req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const duplicate = await hasDuplicateBook(data.title, data.author, id);
  if (duplicate) {
    return res
      .status(409)
      .json({ error: "A book with the same title and author already exists" });
  }

  const updated = await updateBook(id, data);
  return res.status(200).json(updated);
});

app.delete("/api/books/:id", async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "Book ID must be a positive integer" });
  }

  const deleted = await deleteBook(id);
  if (!deleted) {
    return res.status(404).json({ error: "Book not found" });
  }

  return res.status(204).end();
});

app.get("/api/stats", async (req, res) => {
  const stats = await getStats();
  return res.status(200).json(stats);
});

// Deliberate async error route to verify error-handling middleware
app.get("/api/crash", async (req, res) => {
  throw new Error("Simulated async crash");
});


app.use("/api", (req, res) => {
  return res.status(404).json({ error: "Not found" });
});


app.use((err, req, res, next) => {
  console.error(err);
  return res.status(500).json({ error: "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});