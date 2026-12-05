import mongoose from "mongoose";
import { HttpError } from "../errors.js";

export function validateId(req, _res, next) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return next(new HttpError(400, "Invalid id format"));
  }
  return next();
}