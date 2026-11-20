export const VALID_GENRES = [
  "fiction",
  "non-fiction",
  "science",
  "history",
  "fantasy",
  "other",
];

const VALID_SORT_FIELDS = ["id", "title", "author", "year", "rating"];
const VALID_ORDERS = ["asc", "desc"];

export function parsePositiveInt(value) {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    return null;
  }
  const num = Number(value);
  return Number.isSafeInteger(num) ? num : null;
}

export function validateBookPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object" };
  }

  if (typeof body.title !== "string") {
    return { error: "Title is required and must be a string" };
  }
  const title = body.title.trim();
  if (title.length < 1 || title.length > 100) {
    return { error: "Title must be between 1 and 100 characters" };
  }

  if (typeof body.author !== "string") {
    return { error: "Author is required and must be a string" };
  }
  const author = body.author.trim();
  if (author.length < 1 || author.length > 100) {
    return { error: "Author must be between 1 and 100 characters" };
  }

  const currentYear = new Date().getFullYear();
  if (
    typeof body.year !== "number" ||
    !Number.isInteger(body.year) ||
    body.year < 1000 ||
    body.year > currentYear
  ) {
    return {
      error: `Year must be an integer between 1000 and ${currentYear}`,
    };
  }

  if (typeof body.genre !== "string" || !VALID_GENRES.includes(body.genre)) {
    return {
      error: `Genre must be one of: ${VALID_GENRES.join(", ")}`,
    };
  }

  let read = false;
  if (body.read !== undefined) {
    if (typeof body.read !== "boolean") {
      return { error: "Read must be a boolean" };
    }
    read = body.read;
  }

  let rating = null;
  if (body.rating !== undefined && body.rating !== null) {
    if (
      typeof body.rating !== "number" ||
      !Number.isInteger(body.rating) ||
      body.rating < 1 ||
      body.rating > 5
    ) {
      return { error: "Rating must be an integer from 1 to 5, or null" };
    }
    rating = body.rating;
  }

  if (rating !== null && !read) {
    return { error: "A rating is only allowed when read is true" };
  }

  return {
    data: {
      title,
      author,
      year: body.year,
      genre: body.genre,
      read,
      rating,
    },
  };
}

export function mergeAndValidatePatch(existingBook, body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object" };
  }

  const allowedFields = ["title", "author", "year", "genre", "read", "rating"];
  const updates = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      updates[field] = body[field];
    }
  }

  const merged = {
    ...existingBook,
    ...updates,
  };

  return validateBookPayload(merged);
}

export function validateBooksQuery(query) {
  for (const [key, val] of Object.entries(query)) {
    if (Array.isArray(val)) {
      return { error: `Query parameter '${key}' cannot be repeated` };
    }
    if (typeof val !== "string") {
      return { error: `Invalid format for query parameter '${key}'` };
    }
  }

  let genre = null;
  if (query.genre !== undefined) {
    if (!VALID_GENRES.includes(query.genre)) {
      return {
        error: `Invalid genre. Must be one of: ${VALID_GENRES.join(", ")}`,
      };
    }
    genre = query.genre;
  }

  let read = null;
  if (query.read !== undefined) {
    if (query.read !== "true" && query.read !== "false") {
      return { error: "Query parameter 'read' must be 'true' or 'false'" };
    }
    read = query.read === "true";
  }

  const q = query.q !== undefined ? query.q.trim().toLowerCase() : "";

  let sort = "id";
  if (query.sort !== undefined) {
    if (!VALID_SORT_FIELDS.includes(query.sort)) {
      return {
        error: `Invalid sort field. Must be one of: ${VALID_SORT_FIELDS.join(", ")}`,
      };
    }
    sort = query.sort;
  }

  let order = "asc";
  if (query.order !== undefined) {
    if (!VALID_ORDERS.includes(query.order)) {
      return { error: "Order must be 'asc' or 'desc'" };
    }
    order = query.order;
  }

  let limit = 50;
  if (query.limit !== undefined) {
    const parsedLimit = parsePositiveInt(query.limit);
    if (!parsedLimit || parsedLimit > 50) {
      return { error: "Limit must be an integer between 1 and 50" };
    }
    limit = parsedLimit;
  }

  let page = 1;
  if (query.page !== undefined) {
    const parsedPage = parsePositiveInt(query.page);
    if (!parsedPage) {
      return { error: "Page must be a positive integer" };
    }
    page = parsedPage;
  }

  return {
    data: {
      genre,
      read,
      q,
      sort,
      order,
      limit,
      page,
    },
  };
}