import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import Author from "./models/Author.js";
import Book, { ALLOWED_GENRES } from "./models/Book.js";
import {
  HttpError,
  assertValidObjectId,
  handleRouteError,
} from "./errors.js";

const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/readinglist";

const ALLOWED_SORT_FIELDS = ["title", "year", "rating", "createdAt"];
const ALLOWED_ORDERS = ["asc", "desc"];

const app = express();

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    exposedHeaders: ["X-Total-Count"],
  })
);
app.use(express.json());

function ensureJsonObject(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Request body must be a JSON object");
  }
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function ensureAuthorExists(authorId) {
  if (authorId === undefined || authorId === null || authorId === "") {
    return;
  }
  if (!mongoose.isValidObjectId(authorId)) {
    throw new HttpError(400, "Invalid author id");
  }
  const exists = await Author.exists({ _id: authorId });
  if (!exists) {
    throw new HttpError(400, "Author does not exist");
  }
}

function parsePositiveInt(rawValue, paramName, max = Infinity) {
  if (typeof rawValue !== "string" || !/^\d+$/.test(rawValue)) {
    throw new HttpError(400, `Invalid ${paramName} parameter`);
  }
  const parsed = Number(rawValue);
  if (parsed < 1 || parsed > max) {
    throw new HttpError(400, `Invalid ${paramName} parameter`);
  }
  return parsed;
}

// ==================== AUTHORS ROUTES ====================

// GET /api/authors - All authors sorted by name
app.get("/api/authors", async (_req, res, next) => {
  try {
    const authors = await Author.find().sort({ name: 1 });
    return res.status(200).json(authors);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

// GET /api/authors/:id - Single author
app.get("/api/authors/:id", async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, "author id");
    const author = await Author.findById(req.params.id);
    if (!author) {
      throw new HttpError(404, "Author not found");
    }
    return res.status(200).json(author);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

// POST /api/authors - Create a new author
app.post("/api/authors", async (req, res, next) => {
  try {
    ensureJsonObject(req.body);
    const { id: _ignoredId, _id: _ignoredMongoId, ...payload } = req.body;

    const author = await Author.create(payload);
    return res
      .status(201)
      .location(`/api/authors/${author.id}`)
      .json(author);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

// PATCH /api/authors/:id - Partially update an author
app.patch("/api/authors/:id", async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, "author id");
    ensureJsonObject(req.body);

    const author = await Author.findById(req.params.id);
    if (!author) {
      throw new HttpError(404, "Author not found");
    }

    const { id: _ignoredId, _id: _ignoredMongoId, ...updates } = req.body;
    author.set(updates);
    await author.save();

    return res.status(200).json(author);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

// DELETE /api/authors/:id - Delete an author who has no books
app.delete("/api/authors/:id", async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, "author id");

    const author = await Author.findById(req.params.id);
    if (!author) {
      throw new HttpError(404, "Author not found");
    }

    const bookCount = await Book.countDocuments({ author: author._id });
    if (bookCount > 0) {
      throw new HttpError(409, "Cannot delete an author who still has books");
    }

    await author.deleteOne();
    return res.status(204).end();
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

// ==================== BOOKS ROUTES ====================

// GET /api/books - List books with filtering, sorting, and paging
app.get("/api/books", async (req, res, next) => {
  try {
    for (const [key, value] of Object.entries(req.query)) {
      if (Array.isArray(value)) {
        throw new HttpError(400, `Repeated query parameter: ${key}`);
      }
    }

    const {
      genre,
      read,
      author,
      tag,
      q,
      sort = "createdAt",
      order = "asc",
      limit: rawLimit,
      page: rawPage,
    } = req.query;

    const filter = {};

    if (genre !== undefined) {
      if (!ALLOWED_GENRES.includes(genre)) {
        throw new HttpError(400, "Invalid genre query parameter");
      }
      filter.genre = genre;
    }

    if (read !== undefined) {
      if (read !== "true" && read !== "false") {
        throw new HttpError(400, "Invalid read query parameter");
      }
      filter.read = read === "true";
    }

    if (author !== undefined) {
      assertValidObjectId(author, "author query parameter");
      filter.author = author;
    }

    if (tag !== undefined) {
      const normalizedTag = tag.trim().toLowerCase();
      if (!normalizedTag) {
        throw new HttpError(400, "Invalid tag query parameter");
      }
      filter.tags = normalizedTag;
    }

    if (q !== undefined) {
      const trimmedQuery = q.trim();
      if (trimmedQuery.length > 0) {
        filter.title = {
          $regex: escapeRegex(trimmedQuery),
          $options: "i",
        };
      }
    }

    if (!ALLOWED_SORT_FIELDS.includes(sort)) {
      throw new HttpError(400, "Invalid sort query parameter");
    }

    if (!ALLOWED_ORDERS.includes(order)) {
      throw new HttpError(400, "Invalid order query parameter");
    }

    const limit =
      rawLimit !== undefined ? parsePositiveInt(rawLimit, "limit", 50) : 10;
    const page =
      rawPage !== undefined ? parsePositiveInt(rawPage, "page") : 1;

    const direction = order === "desc" ? -1 : 1;
    const skip = (page - 1) * limit;

    const [books, totalCount] = await Promise.all([
      Book.find(filter)
        .sort({ [sort]: direction, _id: 1 })
        .skip(skip)
        .limit(limit)
        .populate("author", "name"),
      Book.countDocuments(filter),
    ]);

    res.set("X-Total-Count", String(totalCount));
    return res.status(200).json(books);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

// GET /api/books/:id - Single book with populated author
app.get("/api/books/:id", async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, "book id");

    const book = await Book.findById(req.params.id).populate("author", "name");
    if (!book) {
      throw new HttpError(404, "Book not found");
    }

    return res.status(200).json(book);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

// POST /api/books - Create a new book
app.post("/api/books", async (req, res, next) => {
  try {
    ensureJsonObject(req.body);
    const { id: _ignoredId, _id: _ignoredMongoId, ...payload } = req.body;

    await ensureAuthorExists(payload.author);

    const book = await Book.create(payload);
    await book.populate("author", "name");

    return res
      .status(201)
      .location(`/api/books/${book.id}`)
      .json(book);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

// PUT /api/books/:id - Replace a book with a complete body
app.put("/api/books/:id", async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, "book id");
    ensureJsonObject(req.body);

    const book = await Book.findById(req.params.id);
    if (!book) {
      throw new HttpError(404, "Book not found");
    }

    await ensureAuthorExists(req.body.author);

    book.title = req.body.title;
    book.author = req.body.author;
    book.year = req.body.year;
    book.genre = req.body.genre !== undefined ? req.body.genre : "other";
    book.read = req.body.read !== undefined ? req.body.read : false;
    book.rating = req.body.rating !== undefined ? req.body.rating : null;
    book.tags = req.body.tags !== undefined ? req.body.tags : [];

    await book.save();
    await book.populate("author", "name");

    return res.status(200).json(book);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

// PATCH /api/books/:id - Partially update a book
app.patch("/api/books/:id", async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, "book id");
    ensureJsonObject(req.body);

    const book = await Book.findById(req.params.id);
    if (!book) {
      throw new HttpError(404, "Book not found");
    }

    if (req.body.author !== undefined) {
      await ensureAuthorExists(req.body.author);
    }

    const {
      id: _ignoredId,
      _id: _ignoredMongoId,
      createdAt: _ignoredCreated,
      updatedAt: _ignoredUpdated,
      ...updates
    } = req.body;

    book.set(updates);
    await book.save();
    await book.populate("author", "name");

    return res.status(200).json(book);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

// DELETE /api/books/:id - Delete a book
app.delete("/api/books/:id", async (req, res, next) => {
  try {
    assertValidObjectId(req.params.id, "book id");

    const deleted = await Book.findByIdAndDelete(req.params.id);
    if (!deleted) {
      throw new HttpError(404, "Book not found");
    }

    return res.status(204).end();
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});// ==================== STATS ROUTE ====================

// GET /api/stats - Live reading statistics computed from MongoDB
app.get("/api/stats", async (_req, res, next) => {
  try {
    const [result] = await Book.aggregate([
      {
        $facet: {
          overview: [
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                read: {
                  $sum: { $cond: [{ $eq: ["$read", true] }, 1, 0] },
                },
                averageRating: { $avg: "$rating" },
              },
            },
          ],
          genres: [
            {
              $group: {
                _id: "$genre",
                count: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]);

    const overview = result?.overview?.[0];
    const total = overview ? overview.total : 0;
    const read = overview ? overview.read : 0;
    const unread = total - read;
    const averageRating =
      overview && overview.averageRating !== null
        ? Math.round(overview.averageRating * 10) / 10
        : null;

    const byGenre = {};
    for (const item of result?.genres || []) {
      if (item._id && item.count > 0) {
        byGenre[item._id] = item.count;
      }
    }

    return res.status(200).json({
      total,
      read,
      unread,
      averageRating,
      byGenre,
    });
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

// ==================== 404 & ERROR MIDDLEWARE ====================

app.use("/api", (_req, res) => {
  return res.status(404).json({ error: "Not found" });
});

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Malformed JSON in request body" });
  }

  console.error("Unhandled server error:", err);
  return res.status(500).json({ error: "Something went wrong" });
});

// ==================== DATABASE & SERVER STARTUP ====================

async function startServer() {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log("Connected to MongoDB");

    await Author.init();
    await Book.init();
    console.log("Database indexes initialized");

    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
}

startServer();