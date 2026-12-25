// src/lib/auth/permissions.ts  (no "server-only": imported by server and client)
import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/admin/access";

export const statement = {
  ...defaultStatements, // user: create/list/get/update/set-role/ban/set-password/delete/impersonate, session: list/revoke/delete
  team: ["create", "read", "update", "deactivate"],
  project: ["create", "read", "update", "deactivate", "assign-team"],
  import: ["create", "read"],
  audit: ["read"],
  portfolio: ["create", "read", "delete", "update"],
  suggestion: ["create", "read", "delete", "update", "review"],
  solution: ["create", "update", "review"],
} as const;

export const ac = createAccessControl(statement);

// Note: no "delete" and no "impersonate" for anyone
export const roles = {
  ADMIN: ac.newRole({
    user: [
      "create",
      "list",
      "get",
      "update",
      "set-role",
      "ban",
      "set-password",
    ],
    session: ["list", "revoke"],
    team: ["create", "read", "update", "deactivate"],
    project: ["create", "read", "update", "deactivate", "assign-team"],
    import: ["create", "read"],
    audit: ["read"],
    portfolio: ["create", "read", "delete"],
    suggestion: ["create", "read", "update", "delete", "review"],
    solution: ["create", "update", "review"],
  }),
  MANAGER: ac.newRole({
    user: ["list", "get"],
    team: ["read"],
    project: ["read"],
    import: ["read"],
    audit: ["read"],
    portfolio: ["read"],
    suggestion: ["read"],
  }),
  SUPERVISOR: ac.newRole({
    user: ["list", "get"],
    team: ["read", "update"], // own teams only: enforced by assertTeamScope below
    project: ["read"],
    import: ["create", "read"],
    portfolio: ["read"],
    suggestion: ["create", "read"],
    solution: ["create", "update"],
  }),
  COLLECTOR: ac.newRole({
    team: ["read"],
    project: ["read"],
    portfolio: ["read"],
    suggestion: ["create", "read"],
  }),
};
export type RoleName = keyof typeof roles;
export type Permissions = {
  [K in keyof typeof statement]?: (typeof statement)[K][number][];
};

/** Sync check, usable in server code and in client components (to hide buttons). */
export function can(
  role: string | null | undefined,
  perms: Permissions,
): boolean {
  if (!role || !(role in roles)) return false;
  return roles[role as RoleName].authorize(perms as never).success;
}
