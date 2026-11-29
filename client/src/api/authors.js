import { request } from "./request.js";

export async function fetchAuthors(signal) {
  const { data } = await request("/api/authors", { signal });
  return data;
}

export async function createAuthor(authorData) {
  const { data } = await request("/api/authors", {
    method: "POST",
    body: authorData,
  });
  return data;
}

export async function updateAuthor(id, updates) {
  const { data } = await request(`/api/authors/${id}`, {
    method: "PATCH",
    body: updates,
  });
  return data;
}

export async function deleteAuthor(id) {
  await request(`/api/authors/${id}`, {
    method: "DELETE",
  });
}