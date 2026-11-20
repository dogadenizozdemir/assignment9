const delay = (ms = 25) => new Promise((resolve) => setTimeout(resolve, ms));

let nextId = 7;

let books = [
  {
    id: 1,
    title: "Dune",
    author: "Frank Herbert",
    year: 1965,
    genre: "fantasy",
    read: true,
    rating: 5,
  },
  {
    id: 2,
    title: "Sapiens",
    author: "Yuval Noah Harari",
    year: 2011,
    genre: "history",
    read: true,
    rating: 4,
  },
  {
    id: 3,
    title: "The Left Hand of Darkness",
    author: "Ursula K. Le Guin",
    year: 1969,
    genre: "fiction",
    read: true,
    rating: 4,
  },
  {
    id: 4,
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    year: 1988,
    genre: "science",
    read: true,
    rating: null,
  },
  {
    id: 5,
    title: "1984",
    author: "George Orwell",
    year: 1949,
    genre: "fiction",
    read: false,
    rating: null,
  },
  {
    id: 6,
    title: "Project Hail Mary",
    author: "Andy Weir",
    year: 2021,
    genre: "science",
    read: false,
    rating: null,
  },
];

export async function getAllBooks() {
  await delay();
  return books.map((book) => ({ ...book }));
}

export async function getBookById(id) {
  await delay();
  const found = books.find((book) => book.id === id);
  return found ? { ...found } : null;
}

export async function hasDuplicateBook(title, author, excludeId = null) {
  await delay();
  const normalizedTitle = title.trim().toLowerCase();
  const normalizedAuthor = author.trim().toLowerCase();

  return books.some(
    (book) =>
      book.id !== excludeId &&
      book.title.trim().toLowerCase() === normalizedTitle &&
      book.author.trim().toLowerCase() === normalizedAuthor
  );
}

export async function createBook({ title, author, year, genre, read, rating }) {
  await delay();
  const newBook = {
    id: nextId++,
    title,
    author,
    year,
    genre,
    read,
    rating,
  };

  books = [...books, newBook];
  return { ...newBook };
}

export async function replaceBook(id, { title, author, year, genre, read, rating }) {
  await delay();
  const exists = books.some((book) => book.id === id);
  if (!exists) return null;

  const updatedBook = {
    id,
    title,
    author,
    year,
    genre,
    read,
    rating,
  };

  books = books.map((book) => (book.id === id ? updatedBook : book));
  return { ...updatedBook };
}

export async function updateBook(id, mergedFields) {
  await delay();
  const exists = books.some((book) => book.id === id);
  if (!exists) return null;

  const updatedBook = {
    id,
    ...mergedFields,
  };

  books = books.map((book) => (book.id === id ? updatedBook : book));
  return { ...updatedBook };
}

export async function deleteBook(id) {
  await delay();
  const initialLength = books.length;
  books = books.filter((book) => book.id !== id);
  return books.length < initialLength;
}

export async function getStats() {
  await delay();
  const total = books.length;
  const readCount = books.filter((book) => book.read).length;
  const unreadCount = total - readCount;

  const ratedBooks = books.filter((book) => book.rating !== null);
  const averageRating =
    ratedBooks.length > 0
      ? Number(
          (
            ratedBooks.reduce((sum, book) => sum + book.rating, 0) /
            ratedBooks.length
          ).toFixed(1)
        )
      : null;

  const byGenre = {};
  for (const book of books) {
    byGenre[book.genre] = (byGenre[book.genre] || 0) + 1;
  }

  return {
    total,
    read: readCount,
    unread: unreadCount,
    averageRating,
    byGenre,
  };
}