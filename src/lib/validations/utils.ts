import { z } from "zod";

/** Empty string from an input becomes undefined. */
export const optionalString = (schema: z.ZodString) =>
  schema.or(z.literal("")).transform((value) => value || undefined);