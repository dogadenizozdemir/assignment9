import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import Author from "./models/Author.js";
import Book from "./models/Book.js";
import {
  HttpError,
  assertValidObjectId,
  handleRouteError,
} from "./errors.js";

const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/readinglist";

const app = express();

app.use(
  cors({
    origin: CLIENT_ORIGIN,
  })
);
app.use(express.json());

function ensureJsonObject(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Request body must be a JSON object");
  }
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