import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { Author } from "./models/Author.js";
import { Book } from "./models/Book.js";
import { User } from "./models/User.js";

const uri = process.env.MONGODB_URI;
const seedPassword = process.env.SEED_PASSWORD;
const adminEmail = (process.env.ADMIN_EMAIL || "admin@example.com").trim().toLowerCase();

if (!uri) {
  console.error("Fatal: MONGODB_URI environment variable is not set.");
  process.exit(1);
}

if (!seedPassword || seedPassword.length < 8) {
  console.error("Fatal: SEED_PASSWORD must be set and at least 8 characters long.");
  process.exit(1);
}

if (Buffer.byteLength(seedPassword, "utf8") > 72) {
  console.error("Fatal: SEED_PASSWORD must be at most 72 bytes.");
  process.exit(1);
}

const AUTHORS_DATA = [
  { name: "Frank Herbert", born: 1920 },
  { name: "Ursula K. Le Guin", born: 1929 },
  { name: "Isaac Asimov", born: 1920 },
  { name: "Yuval Noah Harari", born: 1976 },
  { name: "Octavia E. Butler", born: 1947 },
];

async function seed() {
  try {
    await mongoose.connect(uri);
    console.log("Connected to MongoDB for seeding...");

    await Promise.all([Author.init(), Book.init(), User.init()]);

    await Promise.all([
      Book.deleteMany({}),
      Author.deleteMany({}),
      User.deleteMany({}),
    ]);

    const passwordHash = await bcrypt.hash(seedPassword, 12);

    const [alice, bob, admin] = await User.create([
      { email: "alice@example.com", passwordHash, role: "user" },
      { email: "bob@example.com", passwordHash, role: "user" },
      { email: adminEmail, passwordHash, role: "admin" },
    ]);

    const createdAuthors = await Author.create(AUTHORS_DATA);
    const authorByName = Object.fromEntries(
      createdAuthors.map((author) => [author.name, author._id])
    );

    const booksData = [
      // Alice's books (5 books)
      {
        title: "Dune",
        author: authorByName["Frank Herbert"],
        owner: alice._id,
        year: 1965,
        genre: "fiction",
        tags: ["sci-fi", "classic", "desert"],
        read: true,
        rating: 5,
      },
      {
        title: "Dune Messiah",
        author: authorByName["Frank Herbert"],
        owner: alice._id,
        year: 1969,
        genre: "fiction",
        tags: ["sci-fi", "sequel"],
        read: true,
        rating: 4,
      },
      {
        title: "The Left Hand of Darkness",
        author: authorByName["Ursula K. Le Guin"],
        owner: alice._id,
        year: 1969,
        genre: "fiction",
        tags: ["sci-fi", "anthropology"],
        read: true,
        rating: 5,
      },
      {
        title: "A Wizard of Earthsea",
        author: authorByName["Ursula K. Le Guin"],
        owner: alice._id,
        year: 1968,
        genre: "fantasy",
        tags: ["magic", "classic"],
        read: false,
        rating: null,
      },
      {
        title: "Sapiens: A Brief History of Humankind",
        author: authorByName["Yuval Noah Harari"],
        owner: alice._id,
        year: 2011,
        genre: "history",
        tags: ["anthropology", "bestseller"],
        read: true,
        rating: 4,
      },
      // Bob's books (4 books)
      {
        title: "The Dispossessed",
        author: authorByName["Ursula K. Le Guin"],
        owner: bob._id,
        year: 1974,
        genre: "fiction",
        tags: ["sci-fi", "politics"],
        read: false,
        rating: null,
      },
      {
        title: "Foundation",
        author: authorByName["Isaac Asimov"],
        owner: bob._id,
        year: 1951,
        genre: "fiction",
        tags: ["sci-fi", "empire"],
        read: true,
        rating: 5,
      },
      {
        title: "I, Robot",
        author: authorByName["Isaac Asimov"],
        owner: bob._id,
        year: 1950,
        genre: "science",
        tags: ["robots", "short-stories"],
        read: false,
        rating: null,
      },
      {
        title: "Kindred",
        author: authorByName["Octavia E. Butler"],
        owner: bob._id,
        year: 1979,
        genre: "fantasy",
        tags: ["time-travel", "classic"],
        read: true,
        rating: 5,
      },
    ];

    const createdBooks = await Book.create(booksData);

    console.log(
      `Seed complete: ${3} users (${alice.email}, ${bob.email}, ${admin.email}), ${createdAuthors.length} authors, ${createdBooks.length} books.`
    );
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();