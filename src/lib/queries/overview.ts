import "server-only";

import type { Role } from "@/generated/prisma/enums";
import { requireUser } from "@/lib/auth-lib/session";
import prisma from "@/lib/prisma";

/* Overview (نظرة عامة) */

export async function getAdminOverview() {
  await requireUser(); // login check only: no role check, no scope

  const [activeUsers, inactiveUsers, byRole, teams, projects] =
    await Promise.all([
      prisma.user.count({ where: { banned: false } }),
      prisma.user.count({ where: { banned: true } }),
      prisma.user.groupBy({
        by: ["role"],
        where: { banned: false },
        _count: { _all: true },
      }),
      prisma.team.count({ where: { isActive: true } }),
      prisma.project.count({ where: { isActive: true } }),
    ]);

  return {
    users: {
      total: activeUsers + inactiveUsers,
      active: activeUsers,
      inactive: inactiveUsers,
      byRole: Object.fromEntries(
        byRole.map((r) => [r.role, r._count._all]),
      ) as Partial<Record<Role, number>>,
    },
    teams,
    projects,
  };
}
