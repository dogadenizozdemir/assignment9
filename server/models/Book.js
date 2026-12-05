import mongoose from "mongoose";
import { applyToJSON } from "./toJSON.js";

const ALLOWED_GENRES = [
  "fiction",
  "non-fiction",
  "science",
  "history",
  "fantasy",
  "other",
];

const currentYear = () => new Date().getFullYear();

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [1, "Title must be at least 1 character"],
      maxlength: [200, "Title must be at most 200 characters"],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Author",
      required: [true, "Author is required"],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Owner is required"],
    },
    year: {
      type: Number,
      required: [true, "Publication year is required"],
      validate: [
        {
          validator: Number.isInteger,
          message: "Publication year must be an integer",
        },
        {
          validator(value) {
            return value >= 1450 && value <= currentYear();
          },
          message: `Publication year must be between 1450 and ${currentYear()}`,
        },
      ],
    },
    genre: {
      type: String,
      default: "other",
      lowercase: true,
      trim: true,
      enum: {
        values: ALLOWED_GENRES,
        message: `Genre must be one of: ${ALLOWED_GENRES.join(", ")}`,
      },
    },
    tags: {
      type: [
        {
          type: String,
          trim: true,
          lowercase: true,
          minlength: [1, "Each tag must be at least 1 character"],
          maxlength: [30, "Each tag must be at most 30 characters"],
        },
      ],
      default: [],
      validate: {
        validator(arr) {
          return Array.isArray(arr) && arr.length <= 5;
        },
        message: "A book can have at most 5 tags",
      },
    },
    read: {
      type: Boolean,
      default: false,
    },
    rating: {
      type: Number,
      default: null,
      validate: [
        {
          validator(value) {
            if (value === null || value === undefined) return true;
            return Number.isInteger(value) && value >= 1 && value <= 5;
          },
          message: "Rating must be an integer between 1 and 5, or null",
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
  },
  {
    timestamps: true,
  }
);

bookSchema.index(
  { owner: 1, title: 1, author: 1 },
  {
    unique: true,
    collation: { locale: "en", strength: 2 },
  }
);

applyToJSON(bookSchema);

export const Book = mongoose.model("Book", bookSchema);