// src/lib/auth-client.ts
import { adminClient, inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import type { auth } from "@/lib/auth-lib/auth";
import { ac, roles } from "@/lib/auth-lib/permissions";

export const { signIn, getSession, useSession, signOut } = createAuthClient({
  plugins: [adminClient({ ac, roles }), inferAdditionalFields<typeof auth>()],
});
