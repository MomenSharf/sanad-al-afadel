// lib/actions/errors.ts
import type { ErrorCode, FieldErrors } from "./types";

export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public fieldErrors?: FieldErrors,
  ) {
    super(message);
    this.name = "AppError";
  }
}