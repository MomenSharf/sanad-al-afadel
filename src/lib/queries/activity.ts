import "server-only";

import { requireUser } from "@/lib/auth-lib/session";
import prisma from "@/lib/prisma";
import { isAll, userScope } from "./scopes";

/* Recent activity (آخر النشاطات) */

export async function getRecentActivity() {
  const actor = await requireUser();

  return prisma.auditLog.findMany({
    where: isAll(actor) ? {} : { actor: userScope(actor) },
    select: {
      id: true,
      action: true,
      entityType: true,
      createdAt: true,
      actor: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
}
