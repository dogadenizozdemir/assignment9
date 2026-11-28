import mongoose from "mongoose";

export class HttpError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function assertValidObjectId(id, label = "id") {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, `Invalid ${label}`);
  }
}

export function handleRouteError(err, res, next) {
  if (err instanceof HttpError) {
    const payload = { error: err.message };
    if (err.details) {
      payload.details = err.details;
    }
    return res.status(err.status).json(payload);
  }

  if (err?.name === "ValidationError") {
    const details = Object.values(err.errors || {}).map((item) => item.message);
    return res.status(400).json({
      error: "Validation failed",
      details,
    });
  }

  if (err?.name === "CastError") {
    return res.status(400).json({
      error: `Invalid ${err.path || "id"}`,
    });
  }

  if (err?.code === 11000) {
    const keys = Object.keys(err.keyPattern || err.keyValue || {});
    const message = keys.includes("title")
      ? "A book with this title and author already exists"
      : keys.includes("name")
        ? "An author with this name already exists"
        : "Duplicate resource already exists";
    return res.status(409).json({ error: message });
  }

  return next(err);
}