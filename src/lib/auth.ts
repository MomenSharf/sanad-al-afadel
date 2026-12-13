// src/lib/auth.ts
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";

import { ac, roles } from "@/lib/auth/permissions";
import prisma from "@/lib/prisma";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),

  emailAndPassword: {
    enabled: true,
    disableSignUp: true, // IMPORTANT: users are created by admins only
    autoSignIn: false,
    minPasswordLength: 10,
    maxPasswordLength: 128,
    revokeSessionsOnPasswordReset: true,
  },

  // Fields only the server can set (input: false)
  user: {
    additionalFields: {
      employeeCode: { type: "string", required: false, input: false },
      phone: { type: "string", required: false, input: false },
      jobTitle: { type: "string", required: false, input: false },
      teamId: { type: "string", required: false, input: false },
      mustChangePassword: {
        type: "boolean",
        required: false,
        input: false,
        defaultValue: true,
      },
    },
  },

  session: {
    expiresIn: 60 * 60 * 8, // 8h
    updateAge: 60 * 60,
    // No cookieCache on purpose: role changes and bans must apply immediately
  },

  rateLimit: { enabled: true, storage: "database" }, // uses your rate_limit table

  plugins: [
    admin({ ac, roles, defaultRole: "COLLECTOR", adminRoles: ["ADMIN"] }),
    nextCookies(), // keep last: lets server actions set cookies
  ],
});
