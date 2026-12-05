import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { User } from "../models/User.js";
import { HttpError } from "../errors.js";

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.set("WWW-Authenticate", "Bearer");
      return next(new HttpError(401, "Authentication required"));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      res.set("WWW-Authenticate", "Bearer");
      return next(new HttpError(401, "Authentication required"));
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ["HS256"],
      });
    } catch {
      res.set("WWW-Authenticate", "Bearer");
      return next(new HttpError(401, "Invalid or expired token"));
    }

    if (!payload || typeof payload.sub !== "string" || !mongoose.isValidObjectId(payload.sub)) {
      res.set("WWW-Authenticate", "Bearer");
      return next(new HttpError(401, "Invalid or expired token"));
    }

    // DB lookup stays outside the 401 catch so database failures propagate as 500
    const user = await User.findById(payload.sub);
    if (!user) {
      res.set("WWW-Authenticate", "Bearer");
      return next(new HttpError(401, "Invalid or expired token"));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireRole(...allowedRoles) {
  return function checkRole(req, res, next) {
    if (!req.user) {
      res.set("WWW-Authenticate", "Bearer");
      return next(new HttpError(401, "Authentication required"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new HttpError(403, "Forbidden: insufficient permissions"));
    }

    return next();
  };
}