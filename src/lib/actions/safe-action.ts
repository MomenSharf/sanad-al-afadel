// lib/actions/create-action.ts
import { z } from "zod";

import type { Permissions } from "@/lib/auth-lib/permissions";
import {
  requirePermission,
  requireUser,
  type SessionUser,
} from "@/lib/auth-lib/session";
import prisma from "@/lib/prisma";

import type { ActionResult } from "./types";
import { flattenZodError, toFailure } from "./utils";

type AuditEntry = { action: string; entityType: string; entityId?: string };

type Options<S extends z.ZodType> = {
  schema: S;
  permission?: Permissions; // omit = any active signed-in user
  allowPasswordChange?: boolean; // only for the change-password action
};

export function safeAction<S extends z.ZodType, T>(
  { schema, permission, allowPasswordChange }: Options<S>,
  handler: (ctx: {
    input: z.output<S>;
    user: SessionUser;
    audit: (entry: AuditEntry) => void;
  }) => Promise<T>,
) {
  return async (raw: unknown): Promise<ActionResult<T>> => {
    const entries: AuditEntry[] = [];
    try {
      const user = permission
        ? await requirePermission(permission, { allowPasswordChange })
        : await requireUser({ allowPasswordChange });

      const parsed = schema.safeParse(raw);
      if (!parsed.success) {
        console.log(parsed.error);
        
        return {
          ok: false,
          code: "VALIDATION",
          message: "البيانات المدخلة غير صحيحة",
          fieldErrors: flattenZodError(parsed.error),
        };
      }

      const data = await handler({
        input: parsed.data,
        user,
        audit: (e) => entries.push(e),
      });

      if (entries.length) {
        await prisma.auditLog
          .createMany({
            data: entries.map((e) => ({ ...e, actorId: user.id })),
          })
          .catch((err) => console.error("[audit]", err));
      }
      return { ok: true, data };
    } catch (e) {
      return toFailure(e);
    }
  };
}
