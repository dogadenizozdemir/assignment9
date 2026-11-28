import mongoose from "mongoose";
import Author from "./models/Author.js";
import Book from "./models/Book.js";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/readinglist";

const seedAuthors = [
  { name: "Frank Herbert", born: 1920 },
  { name: "Ursula K. Le Guin", born: 1929 },
  { name: "Yuval Noah Harari", born: 1976 },
  { name: "Carl Sagan", born: 1934 },
  { name: "George Orwell", born: 1903 },
];

async function seedDatabase() {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB for seeding...");

  await Book.deleteMany({});
  await Author.deleteMany({});

  await Author.init();
  await Book.init();

  const insertedAuthors = await Author.insertMany(seedAuthors);
  const authorByName = Object.fromEntries(
    insertedAuthors.map((author) => [author.name, author._id])
  );

  const seedBooks = [
    {
      title: "Dune",
      author: authorByName["Frank Herbert"],
      year: 1965,
      genre: "science",
      read: true,
      rating: 5,
      tags: ["classic", "sci-fi", "space"],
    },
    {
      title: "Dune Messiah",
      author: authorByName["Frank Herbert"],
      year: 1969,
      genre: "science",
      read: false,
      rating: null,
      tags: ["sci-fi", "sequel"],
    },
    {
      title: "The Left Hand of Darkness",
      author: authorByName["Ursula K. Le Guin"],
      year: 1969,
      genre: "science",
      read: true,
      rating: 5,
      tags: ["classic", "hugo-winner"],
    },
    {
      title: "A Wizard of Earthsea",
      author: authorByName["Ursula K. Le Guin"],
      year: 1968,
      genre: "fantasy",
      read: true,
      rating: 4,
      tags: ["fantasy", "magic"],
    },
    {
      title: "Sapiens: A Brief History of Humankind",
      author: authorByName["Yuval Noah Harari"],
      year: 2011,
      genre: "history",
      read: true,
      rating: 4,
      tags: ["history", "anthropology"],
    },
    {
      title: "Homo Deus",
      author: authorByName["Yuval Noah Harari"],
      year: 2015,
      genre: "non-fiction",
      read: false,
      rating: null,
      tags: ["future", "philosophy"],
    },
    {
      title: "Cosmos",
      author: authorByName["Carl Sagan"],
      year: 1980,
      genre: "science",
      read: true,
      rating: 5,
      tags: ["astronomy", "science"],
    },
    {
      title: "1984",
      author: authorByName["George Orwell"],
      year: 1949,
      genre: "fiction",
      read: true,
      rating: 5,
      tags: ["dystopia", "classic"],
    },
    {
      title: "Animal Farm",
      author: authorByName["George Orwell"],
      year: 1945,
      genre: "fiction",
      read: false,
      rating: null,
      tags: [],
    },
  ];

  const insertedBooks = await Book.insertMany(seedBooks);
  console.log(
    `Seeded ${insertedAuthors.length} authors and ${insertedBooks.length} books.`
  );
}

try {
  await seedDatabase();
} catch (error) {
  console.error("Seeding failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
  console.log("Disconnected from MongoDB.");
}