// get-actions.ts
"use server";

import { headers } from "next/headers";
import { z } from "zod";

import type { Prisma } from "@/generated/prisma/client";
import { Role } from "@/generated/prisma/enums";
import { auth } from "@/lib/auth-lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";

/* ───────── Current user ───────── */

// Better Auth types the role as string | null | undefined.
// Anything that is not ADMIN / MANAGER / SUPERVISOR gets the collector scope (least privilege).
type Actor = { id: string; role?: string | null };

async function getActor(): Promise<Actor> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.banned) throw new Error("Unauthorized");
  return session.user;
}

/* ───────── Who can see what (applied inside every query) ───────── */

const isAll = (a: Actor) => a.role === Role.ADMIN || a.role === Role.MANAGER;

function userScope(a: Actor): Prisma.UserWhereInput {
  if (isAll(a)) return {};
  if (a.role === Role.SUPERVISOR)
    return { OR: [{ id: a.id }, { team: { supervisorId: a.id } }] };
  return { id: a.id }; // collector: only themselves
}

function teamScope(a: Actor): Prisma.TeamWhereInput {
  if (isAll(a)) return {};
  if (a.role === Role.SUPERVISOR) return { supervisorId: a.id };
  return { members: { some: { id: a.id } } }; // collector: own team
}

function projectScope(a: Actor): Prisma.ProjectWhereInput {
  return isAll(a) ? {} : { teams: { some: { team: teamScope(a) } } };
}

/* ───────── Users ───────── */

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  employeeCode: true,
  phone: true,
  jobTitle: true,
  banned: true,
  team: { select: { id: true, name: true } },
} satisfies Prisma.UserSelect;

const getUsersSchema = z.object({
  search: z.string().trim().optional(),
  role: z.enum(Role).optional(),
  teamId: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export async function getUsers(params: z.input<typeof getUsersSchema> = {}) {
  const actor = await getActor();
  const { search, role, teamId, page, pageSize } = getUsersSchema.parse(params);

  const where: Prisma.UserWhereInput = {
    AND: [
      userScope(actor),
      role ? { role } : {},
      teamId ? { teamId } : {},
      search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { employeeCode: { contains: search } },
            ],
          }
        : {},
    ],
  };

  const [items, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: userSelect,
      orderBy: { name: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

/** Returns null when the user does not exist or is outside the actor's scope. */
export async function getUser(id: string) {
  const actor = await getActor();

  return prisma.user.findFirst({
    where: { AND: [{ id }, userScope(actor)] },
    select: userSelect,
  });
}

/* ───────── Teams ───────── */

export async function getTeams() {
  const actor = await getActor();

  return prisma.team.findMany({
    where: { AND: [teamScope(actor), { isActive: true }] },
    select: {
      id: true,
      name: true,
      supervisor: { select: { id: true, name: true } },
      _count: { select: { members: true } },
    },
    orderBy: { name: "asc" },
  });
}

/* ───────── Projects ───────── */

export async function getProjects() {
  const actor = await getActor();

  return prisma.project.findMany({
    where: { AND: [projectScope(actor), { isActive: true }] },
    select: {
      id: true,
      name: true,
      teams: { select: { team: { select: { id: true, name: true } } } },
    },
    orderBy: { name: "asc" },
  });
}

/* ───────── Recent activity (آخر النشاطات) ───────── */

export async function getRecentActivity() {
  const actor = await getActor();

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

/* ───────── Overview (نظرة عامة) ───────── */

export async function getAdminOverview() {
  const actor = await getActor();

  const userWhere = userScope(actor);
  const teamWhere: Prisma.TeamWhereInput = {
    AND: [teamScope(actor), { isActive: true }],
  };
  const projectWhere: Prisma.ProjectWhereInput = {
    AND: [projectScope(actor), { isActive: true }],
  };

  const [activeUsers, inactiveUsers, byRole, teams, projects] =
    await Promise.all([
      prisma.user.count({ where: { AND: [userWhere, { banned: false }] } }),
      prisma.user.count({ where: { AND: [userWhere, { banned: true }] } }),
      prisma.user.groupBy({
        by: ["role"],
        where: { AND: [userWhere, { banned: false }] },
        _count: { _all: true },
      }),
      prisma.team.count({ where: teamWhere }),
      prisma.project.count({ where: projectWhere }),
    ]);

  return {
    users: {
      total: activeUsers + inactiveUsers,
      active: activeUsers,
      inactive: inactiveUsers,
      // { ADMIN: 1, SUPERVISOR: 3, COLLECTOR: 49, ... } for active users
      byRole: Object.fromEntries(
        byRole.map((r) => [r.role, r._count._all]),
      ) as Partial<Record<Role, number>>,
    },
    teams,
    projects,
  };
}

export async function getSuggestionsOverview() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const [suggestions, groups] = await Promise.all([
    prisma.suggestion.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        status: true,
        reviewNote: true,
        createdAt: true,
        author: { select: { name: true } },
      },
    }),
    prisma.suggestion.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const count = (status: string) =>
    groups.find((g) => g.status === status)?._count._all ?? 0;

  return {
    suggestions,
    stats: {
      total: groups.reduce((sum, g) => sum + g._count._all, 0),
      underReview: count("UNDER_REVIEW"),
      implemented: count("IMPLEMENTED"),
    },
  };
}

