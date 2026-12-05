import mongoose from "mongoose";
import { applyToJSON } from "./toJSON.js";

const currentYear = new Date().getFullYear();

const authorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Author name is required"],
      trim: true,
      minlength: [1, "Author name must be at least 1 character"],
      maxlength: [100, "Author name must be at most 100 characters"],
      unique: true,
    },
    born: {
      type: Number,
      default: null,
      min: [1000, "Birth year must be at least 1000"],
      max: [currentYear, `Birth year cannot exceed ${currentYear}`],
      validate: {
        validator(value) {
          return value === null || value === undefined || Number.isInteger(value);
        },
        message: "Birth year must be an integer",
      },
    },
  },
  {
    timestamps: true,
    strict: true,
  }
);

applyToJSON(authorSchema);

export const Author = mongoose.model("Author", authorSchema);
export default Author;