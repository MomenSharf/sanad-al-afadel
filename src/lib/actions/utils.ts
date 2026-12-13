// lib/actions/utils.ts
import { unstable_rethrow } from "next/navigation";
import { APIError } from "better-auth/api";
import type { ZodError } from "zod";
import { Prisma } from "@/generated/prisma/client"; // adjust to your Prisma 7 generator output path
import { AppError } from "./errors";
import type { ActionFailure, FieldErrors } from "./types";

export function flattenZodError(error: ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !(key in out)) out[key] = issue.message;
  }
  return out;
}

export function toFailure(e: unknown): ActionFailure {
  // Lets redirect(), notFound(), etc. pass through untouched
  unstable_rethrow(e);

  if (e instanceof AppError) {
    return { ok: false, code: e.code, message: e.message, fieldErrors: e.fieldErrors };
  }

  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    switch (e.code) {
      case "P2002": {
        // meta shape can differ with driver adapters, so fall back safely
        const target = (e.meta?.target as string[] | undefined)?.[0];
        return {
          ok: false,
          code: "CONFLICT",
          message: "This record already exists",
          fieldErrors: target ? { [target]: "Already in use" } : undefined,
        };
      }
      case "P2025":
        return { ok: false, code: "NOT_FOUND", message: "Record not found" };
      case "P2003":
        return { ok: false, code: "VALIDATION", message: "A related record does not exist" };
    }
  }

  if (e instanceof APIError) {
    const status = Number(e.statusCode);
    const message = e.body?.message ?? "Request failed";
    if (status === 401) return { ok: false, code: "UNAUTHENTICATED", message };
    if (status === 403) return { ok: false, code: "FORBIDDEN", message };
    if (status === 404) return { ok: false, code: "NOT_FOUND", message };
    if (status === 400 || status === 422) return { ok: false, code: "VALIDATION", message };
  }

  console.error("[action:error]", e); // send to Sentry here
  return { ok: false, code: "INTERNAL", message: "Something went wrong. Please try again." };
}