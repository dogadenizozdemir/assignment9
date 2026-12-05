import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Author } from "./models/Author.js";
import { Book } from "./models/Book.js";
import { User } from "./models/User.js";
import { HttpError, errorHandler } from "./errors.js";
import { requestLogger } from "./middleware/logger.js";
import { requireAuth } from "./middleware/auth.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

// Valid 60-char cost-12 bcrypt hash used when an email does not exist so login timing stays uniform
const DUMMY_PASSWORD_HASH =
  "$2b$12$abcdefghijklmnopqrstuuABCDEFGHIJKLMNOPQRSTUVWXYZ01234";

// 1. Core middleware (registered before routes so preflight OPTIONS never requires a token)
app.use(requestLogger);
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    exposedHeaders: ["X-Total-Count"],
  })
);
app.use(express.json());

// 2. Public authentication routes
app.post("/api/auth/register", async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string") {
      throw new HttpError(400, "Email and password must be strings");
    }
    if (password.length < 8) {
      throw new HttpError(400, "Password must be at least 8 characters long");
    }
    if (Buffer.byteLength(password, "utf8") > 72) {
      throw new HttpError(
        400,
        "Password must be at most 72 bytes (bcrypt truncates inputs beyond 72 bytes)"
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Ignore any role or unexpected fields from req.body; registration always creates a normal user
    const user = await User.create({
      email,
      passwordHash,
      role: "user",
    });

    return res.status(201).json(user);
  } catch (err) {
    return next(err);
  }
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string") {
      throw new HttpError(400, "Email and password must be strings");
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      throw new HttpError(400, "Email and password are required");
    }

    const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");
    const hashToCompare = user ? user.passwordHash : DUMMY_PASSWORD_HASH;
    const passwordMatches = await bcrypt.compare(password, hashToCompare);

    if (!user || !passwordMatches) {
      throw new HttpError(401, "Invalid email or password");
    }

    const token = jwt.sign(
      { sub: user.id, role: user.role },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: process.env.JWT_EXPIRES_IN || "1h",
      }
    );

    return res.status(200).json({
      token,
      user,
    });
  } catch (err) {
    return next(err);
  }
});

// 3. Authenticated user profile route
app.get("/api/auth/me", requireAuth, (req, res) => {
  return res.status(200).json(req.user);
});

// --- Authors Routes ---
app.get("/api/authors", async (_req, res, next) => {
  try {
    const authors = await Author.find().sort({ name: 1 });
    return res.json(authors);
  } catch (err) {
    return next(err);
  }
});

app.get("/api/authors/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new HttpError(400, "Invalid author id");
    }
    const author = await Author.findById(id);
    if (!author) {
      throw new HttpError(404, "Author not found");
    }
    return res.json(author);
  } catch (err) {
    return next(err);
  }
});

app.post("/api/authors", async (req, res, next) => {
  try {
    const { name, born } = req.body ?? {};
    const author = await Author.create({
      name,
      born: born === undefined || born === "" ? null : born,
    });
    res.set("Location", `/api/authors/${author.id}`);
    return res.status(201).json(author);
  } catch (err) {
    return next(err);
  }
});

app.patch("/api/authors/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new HttpError(400, "Invalid author id");
    }
    const author = await Author.findById(id);
    if (!author) {
      throw new HttpError(404, "Author not found");
    }

    const { name, born } = req.body ?? {};
    if (name !== undefined) author.name = name;
    if (born !== undefined) author.born = born === "" ? null : born;

    await author.save();
    return res.json(author);
  } catch (err) {
    return next(err);
  }
});

app.delete("/api/authors/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new HttpError(400, "Invalid author id");
    }
    const author = await Author.findById(id);
    if (!author) {
      throw new HttpError(404, "Author not found");
    }

    const bookCount = await Book.countDocuments({ author: id });
    if (bookCount > 0) {
      throw new HttpError(409, "Cannot delete an author who still has books");
    }

    await author.deleteOne();
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

// --- Books Routes ---
function buildBookFilter(query) {
  const filter = {};

  if (query.genre) {
    filter.genre = String(query.genre).trim().toLowerCase();
  }

  if (query.read === "true") {
    filter.read = true;
  } else if (query.read === "false") {
    filter.read = false;
  }

  if (query.author) {
    if (!mongoose.isValidObjectId(query.author)) {
      throw new HttpError(400, "Invalid author filter id");
    }
    filter.author = query.author;
  }

  if (query.tag) {
    filter.tags = String(query.tag).trim().toLowerCase();
  }

  if (query.q && String(query.q).trim() !== "") {
    const escaped = String(query.q)
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.title = { $regex: escaped, $options: "i" };
  }

  return filter;
}

app.get("/api/books", async (req, res, next) => {
  try {
    const filter = buildBookFilter(req.query);

    const allowedSortFields = ["createdAt", "title", "year", "rating"];
    const sortField = allowedSortFields.includes(req.query.sort)
      ? req.query.sort
      : "createdAt";
    const sortOrder = req.query.order === "asc" ? 1 : -1;

    const rawLimit = Number.parseInt(req.query.limit, 10);
    const limit =
      Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 10;

    const rawPage = Number.parseInt(req.query.page, 10);
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    const skip = (page - 1) * limit;

    const [books, totalCount] = await Promise.all([
      Book.find(filter)
        .populate("author", "name")
        .sort({ [sortField]: sortOrder, _id: 1 })
        .skip(skip)
        .limit(limit),
      Book.countDocuments(filter),
    ]);

    res.set("X-Total-Count", String(totalCount));
    return res.json(books);
  } catch (err) {
    return next(err);
  }
});

app.get("/api/books/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new HttpError(400, "Invalid book id");
    }
    const book = await Book.findById(id).populate("author", "name");
    if (!book) {
      throw new HttpError(404, "Book not found");
    }
    return res.json(book);
  } catch (err) {
    return next(err);
  }
});

app.post("/api/books", async (req, res, next) => {
  try {
    const { title, author, year, genre, tags, read, rating } = req.body ?? {};
    if (!author || !mongoose.isValidObjectId(author)) {
      throw new HttpError(400, "A valid author id is required");
    }

    const authorExists = await Author.exists({ _id: author });
    if (!authorExists) {
      throw new HttpError(400, "Referenced author does not exist");
    }

    const book = await Book.create({
      title,
      author,
      year,
      genre,
      tags,
      read,
      rating: rating === undefined ? null : rating,
    });

    await book.populate("author", "name");
    res.set("Location", `/api/books/${book.id}`);
    return res.status(201).json(book);
  } catch (err) {
    return next(err);
  }
});

app.put("/api/books/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new HttpError(400, "Invalid book id");
    }
    const book = await Book.findById(id);
    if (!book) {
      throw new HttpError(404, "Book not found");
    }

    const { title, author, year, genre, tags, read, rating } = req.body ?? {};
    if (!author || !mongoose.isValidObjectId(author)) {
      throw new HttpError(400, "A valid author id is required");
    }
    const authorExists = await Author.exists({ _id: author });
    if (!authorExists) {
      throw new HttpError(400, "Referenced author does not exist");
    }

    book.title = title;
    book.author = author;
    book.year = year;
    book.genre = genre !== undefined ? genre : "other";
    book.tags = tags !== undefined ? tags : [];
    book.read = read !== undefined ? read : false;
    book.rating = rating !== undefined ? rating : null;

    await book.save();
    await book.populate("author", "name");
    return res.json(book);
  } catch (err) {
    return next(err);
  }
});

app.patch("/api/books/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new HttpError(400, "Invalid book id");
    }
    const book = await Book.findById(id);
    if (!book) {
      throw new HttpError(404, "Book not found");
    }

    const { title, author, year, genre, tags, read, rating } = req.body ?? {};
    if (author !== undefined) {
      if (!mongoose.isValidObjectId(author)) {
        throw new HttpError(400, "A valid author id is required");
      }
      const authorExists = await Author.exists({ _id: author });
      if (!authorExists) {
        throw new HttpError(400, "Referenced author does not exist");
      }
      book.author = author;
    }
    if (title !== undefined) book.title = title;
    if (year !== undefined) book.year = year;
    if (genre !== undefined) book.genre = genre;
    if (tags !== undefined) book.tags = tags;
    if (read !== undefined) book.read = read;
    if (rating !== undefined) book.rating = rating;

    await book.save();
    await book.populate("author", "name");
    return res.json(book);
  } catch (err) {
    return next(err);
  }
});

app.delete("/api/books/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new HttpError(400, "Invalid book id");
    }
    const deleted = await Book.findByIdAndDelete(id);
    if (!deleted) {
      throw new HttpError(404, "Book not found");
    }
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

// --- Statistics Route ---
app.get("/api/stats", async (_req, res, next) => {
  try {
    const [result] = await Book.aggregate([
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                read: {
                  $sum: { $cond: [{ $eq: ["$read", true] }, 1, 0] },
                },
                avgRating: { $avg: "$rating" },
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

    const summary = result?.summary?.[0];
    const total = summary?.total ?? 0;
    const read = summary?.read ?? 0;
    const unread = total - read;
    const averageRating =
      summary?.avgRating !== null && summary?.avgRating !== undefined
        ? Math.round(summary.avgRating * 10) / 10
        : null;

    const byGenre = {};
    for (const item of result?.genres ?? []) {
      if (item._id) {
        byGenre[item._id] = item.count;
      }
    }

    return res.json({
      total,
      read,
      unread,
      averageRating,
      byGenre,
    });
  } catch (err) {
    return next(err);
  }
});

// 404 fallback for unknown /api routes
app.use("/api", (_req, _res, next) => {
  next(new HttpError(404, "API route not found"));
});

// Centralized error handler
app.use(errorHandler);

// Startup guard: validate JWT_SECRET & connect to MongoDB before listening
async function startServer() {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret || jwtSecret.length < 32) {
    console.error("Fatal: JWT_SECRET must be set and at least 32 characters long.");
    process.exit(1);
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Fatal: MONGODB_URI environment variable is not set.");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log("Connected to MongoDB");

    await Promise.all([Author.init(), Book.init(), User.init()]);
    console.log("Database indexes initialized");

    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

startServer();