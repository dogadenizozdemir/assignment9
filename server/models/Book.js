import mongoose from "mongoose";
import { applyToJSON } from "./toJSON.js";

const currentYear = new Date().getFullYear();

export const ALLOWED_GENRES = [
  "fiction",
  "non-fiction",
  "science",
  "history",
  "fantasy",
  "other",
];

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Book title is required"],
      trim: true,
      minlength: [1, "Book title must be at least 1 character"],
      maxlength: [100, "Book title must be at most 100 characters"],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Author",
      required: [true, "Author is required"],
    },
    year: {
      type: Number,
      required: [true, "Publication year is required"],
      min: [1000, "Year must be at least 1000"],
      max: [currentYear, `Year cannot exceed ${currentYear}`],
      validate: {
        validator(value) {
          return Number.isInteger(value);
        },
        message: "Year must be an integer",
      },
    },
    genre: {
      type: String,
      enum: {
        values: ALLOWED_GENRES,
        message: `Genre must be one of: ${ALLOWED_GENRES.join(", ")}`,
      },
      default: "other",
    },
    read: {
      type: Boolean,
      default: false,
    },
    rating: {
      type: Number,
      default: null,
      min: [1, "Rating must be between 1 and 5"],
      max: [5, "Rating must be between 1 and 5"],
      validate: [
        {
          validator(value) {
            return value === null || value === undefined || Number.isInteger(value);
          },
          message: "Rating must be an integer between 1 and 5 or null",
        },
        {
          validator(value) {
            if (value !== null && value !== undefined && !this.read) {
              return false;
            }
            return true;
          },
          message: "Rating is allowed only when read is true",
        },
      ],
    },
    tags: {
      type: [
        {
          type: String,
          trim: true,
          lowercase: true,
          minlength: [1, "Each tag must be at least 1 character"],
          maxlength: [20, "Each tag must be at most 20 characters"],
        },
      ],
      default: [],
      validate: {
        validator(value) {
          return Array.isArray(value) && value.length <= 5;
        },
        message: "A book can have at most 5 tags",
      },
    },
  },
  {
    timestamps: true,
    strict: true,
  }
);

bookSchema.index(
  { title: 1, author: 1 },
  {
    unique: true,
    collation: { locale: "en", strength: 2 },
  }
);

applyToJSON(bookSchema);

const Book = mongoose.model("Book", bookSchema);

export default Book;