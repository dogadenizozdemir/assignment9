export class HttpError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    if (err.status === 401) {
      res.set("WWW-Authenticate", "Bearer");
    }
    const body = { error: err.message };
    if (err.details) {
      body.details = err.details;
    }
    return res.status(err.status).json(body);
  }

  if (err?.type === "entity.parse.failed" || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({ error: "Malformed JSON body" });
  }

  if (err?.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      error: "Validation failed",
      details,
    });
  }

  if (err?.name === "CastError") {
    return res.status(400).json({ error: `Invalid ${err.path || "id"}` });
  }

  if (err?.code === 11000) {
    const keys = Object.keys(err.keyPattern || {});
    let message = "Resource already exists";
    if (keys.includes("email")) {
      message = "An account with this email already exists";
    } else if (keys.includes("owner") || keys.includes("title")) {
      message = "A book with this title and author already exists";
    } else if (keys.includes("name")) {
      message = "An author with this name already exists";
    }
    return res.status(409).json({ error: message });
  }

  console.error("Unhandled server error:", err);
  return res.status(500).json({ error: "Internal server error" });
}