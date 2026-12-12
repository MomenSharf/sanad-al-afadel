import { Role } from "@/generated/prisma/enums";

export const ROLES = Object.values(Role);

export type RoleValue = Role;

export const ROLE_LABELS: Record<Role, string> = {
  [Role.ADMIN]: "مدير النظام",
  [Role.SUPERVISOR]: "مشرف",
  [Role.COLLECTOR]: "محصل",
  [Role.MANAGER]: "مدير",
};