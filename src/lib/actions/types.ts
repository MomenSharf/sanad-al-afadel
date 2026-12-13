// lib/actions/types.ts
// lib/actions/types.ts
export type ErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "PASSWORD_CHANGE_REQUIRED"
  | "VALIDATION"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTERNAL";
  
export type FieldErrors = Record<string, string>;

export type ActionSuccess<T> = { ok: true; data: T };
export type ActionFailure = {
  ok: false;
  code: ErrorCode;
  message: string;
  fieldErrors?: FieldErrors;
};
export type ActionResult<T = void> = ActionSuccess<T> | ActionFailure;
