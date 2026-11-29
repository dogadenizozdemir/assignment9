import { request } from "./request.js";

export async function fetchBooks(filters = {}, signal) {
  const params = new URLSearchParams();

  if (filters.q && filters.q.trim() !== "") {
    params.set("q", filters.q.trim());
  }
  if (filters.genre && filters.genre !== "all") {
    params.set("genre", filters.genre);
  }
  if (filters.read && filters.read !== "all") {
    params.set("read", filters.read);
  }
  if (filters.author && filters.author !== "all") {
    params.set("author", filters.author);
  }
  if (filters.tag && filters.tag.trim() !== "") {
    params.set("tag", filters.tag.trim().toLowerCase());
  }
  if (filters.sort) {
    params.set("sort", filters.sort);
  }
  if (filters.order) {
    params.set("order", filters.order);
  }
  if (filters.limit) {
    params.set("limit", String(filters.limit));
  }
  if (filters.page) {
    params.set("page", String(filters.page));
  }

  const queryString = params.toString();
  const path = queryString ? `/api/books?${queryString}` : "/api/books";
  const { data, totalCount } = await request(path, { signal });

  return {
    books: Array.isArray(data) ? data : [],
    totalCount: totalCount !== null ? totalCount : Array.isArray(data) ? data.length : 0,
  };
}

export async function createBook(bookData) {
  const { data } = await request("/api/books", {
    method: "POST",
    body: bookData,
  });
  return data;
}

export async function updateBook(id, bookData) {
  const { data } = await request(`/api/books/${id}`, {
    method: "PUT",
    body: bookData,
  });
  return data;
}

export async function patchBook(id, partialData) {
  const { data } = await request(`/api/books/${id}`, {
    method: "PATCH",
    body: partialData,
  });
  return data;
}

export async function deleteBook(id) {
  await request(`/api/books/${id}`, {
    method: "DELETE",
  });
}

export async function fetchStats(signal) {
  const { data } = await request("/api/stats", { signal });
  return data;
}