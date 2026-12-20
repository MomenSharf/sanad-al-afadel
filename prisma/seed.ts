// // Sanad Al-Afadel — database seed
// //
// // Run:  bun prisma/seed.ts   (or `bunx prisma db seed` once configured)
// //
// // Seeds projects, teams, users and their Better Auth credential accounts from
// // prisma/data/seed-data.json.
// //
// // Safe to run more than once:
// //   - projects / teams / users are matched by name / name / email (upsert)
// //   - an existing user's password and security flags are NEVER touched
// //   - a credential account is only created for users that do not have one yet
// //
// // Required env vars:
// //   DATABASE_URL            PostgreSQL connection string
// //   SEED_INTERNAL_PASSWORD  the shared "internal" part of every initial password (min 6 chars)
// //
// // Initial password of each NEW account:  <role lowercase>@<employeeCode>@<SEED_INTERNAL_PASSWORD>
// // e.g. collector@11962@MyInternal

// import { randomUUID } from "node:crypto"
// import { readFileSync } from "node:fs"
// import { dirname, join } from "node:path"

// import { PrismaPg } from "@prisma/adapter-pg"
// import { hashPassword } from "better-auth/crypto"
// import { z } from "zod"

// import { PrismaClient } from "../src/generated/prisma/client"
// import { Role } from "../src/generated/prisma/enums"
// import { fileURLToPath } from "node:url"

// // ─────────────────────────────────────────────────────────────
// // Settings
// // ─────────────────────────────────────────────────────────────

// /**
//  * Initial passwords follow one predictable pattern (see buildInitialPassword),
//  * so each person must change theirs on first login. The sheet had mustChangePassword = false for
//  * everyone; we override that for new accounts only (see the README note).
//  */
// const __dirname = dirname(fileURLToPath(import.meta.url));

// const DATA_FILE = join(__dirname, "data", "seed-data.json");

// // ─────────────────────────────────────────────────────────────
// // Validation
// // ─────────────────────────────────────────────────────────────

// const envSchema = z.object({
//   DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
//   SEED_INTERNAL_PASSWORD: z
//     .string()
//     .min(6, "SEED_INTERNAL_PASSWORD must be at least 6 characters"),
// })

// /** role (lowercase) @ employee code @ internal password */
// function buildInitialPassword(
//   user: { role: string; employeeCode: string | null; email: string },
//   internalPassword: string,
// ): string {
//   if (!user.employeeCode) {
//     throw new Error(`User ${user.email} has no employeeCode, cannot build the initial password`)
//   }
//   return `${user.role.toLowerCase()}@${user.employeeCode}@${internalPassword}`
// }

// const nonEmpty = z.string().trim().min(1)

// const seedDataSchema = z.object({
//   projects: z.array(z.object({ name: nonEmpty })),
//   teams: z.array(
//     z.object({
//       name: nonEmpty,
//       supervisorEmail: z.email(),
//       projects: z.array(nonEmpty).min(1),
//     }),
//   ),
//   users: z.array(
//     z.object({
//       name: nonEmpty,
//       email: z.email(),
//       emailVerified: z.boolean(),
//       role: z.enum(Role),
//       employeeCode: nonEmpty.nullable(),
//       banned: z.boolean(),
//       mustChangePassword: z.boolean(),
//       teamName: nonEmpty.nullable(),
//     }),
//   ),
// })

// type SeedData = z.infer<typeof seedDataSchema>

// function findDuplicates(values: (string | null)[]): string[] {
//   const seen = new Set<string>()
//   const dupes = new Set<string>()
//   for (const v of values) {
//     if (v === null) continue
//     if (seen.has(v)) dupes.add(v)
//     seen.add(v)
//   }
//   return [...dupes]
// }

// /** Cross-checks the zod schema cannot express (uniqueness, references, roles). */
// function assertConsistent(data: SeedData): void {
//   const problems: string[] = []

//   const dupEmails = findDuplicates(data.users.map((u) => u.email.toLowerCase()))
//   if (dupEmails.length) problems.push(`duplicate emails: ${dupEmails.join(", ")}`)

//   const dupCodes = findDuplicates(data.users.map((u) => u.employeeCode))
//   if (dupCodes.length) problems.push(`duplicate employee codes: ${dupCodes.join(", ")}`)

//   const dupTeams = findDuplicates(data.teams.map((t) => t.name))
//   if (dupTeams.length) problems.push(`duplicate team names: ${dupTeams.join(", ")}`)

//   const dupProjects = findDuplicates(data.projects.map((p) => p.name))
//   if (dupProjects.length) problems.push(`duplicate project names: ${dupProjects.join(", ")}`)

//   const usersByEmail = new Map(data.users.map((u) => [u.email.toLowerCase(), u]))
//   const projectNames = new Set(data.projects.map((p) => p.name))
//   const teamNames = new Set(data.teams.map((t) => t.name))

//   for (const team of data.teams) {
//     const supervisor = usersByEmail.get(team.supervisorEmail.toLowerCase())
//     if (!supervisor) {
//       problems.push(`team "${team.name}": supervisor ${team.supervisorEmail} is not in users`)
//     } else if (supervisor.role !== Role.SUPERVISOR) {
//       problems.push(`team "${team.name}": ${team.supervisorEmail} is ${supervisor.role}, not SUPERVISOR`)
//     }
//     for (const project of team.projects) {
//       if (!projectNames.has(project)) {
//         problems.push(`team "${team.name}": unknown project "${project}"`)
//       }
//     }
//   }

//   for (const user of data.users) {
//     if (user.teamName && !teamNames.has(user.teamName)) {
//       problems.push(`user ${user.email}: unknown team "${user.teamName}"`)
//     }
//   }

//   if (problems.length) {
//     throw new Error(`seed-data.json is inconsistent:\n - ${problems.join("\n - ")}`)
//   }
// }

// function loadSeedData(): SeedData {
//   const raw: unknown = JSON.parse(readFileSync(DATA_FILE, "utf8"))
//   const data = seedDataSchema.parse(raw)
//   assertConsistent(data)
//   return data
// }

// // ─────────────────────────────────────────────────────────────
// // Seed
// // ─────────────────────────────────────────────────────────────

// async function main(): Promise<void> {
//   const env = envSchema.parse(process.env)
//   const data = loadSeedData()

//   const prisma = new PrismaClient({
//     adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
//   })

//   try {
//     const emails = data.users.map((u) => u.email.toLowerCase())

//     // Which users already exist, and which of them already have a login account?
//     const existing = await prisma.user.findMany({
//       where: { email: { in: emails } },
//       select: {
//         id: true,
//         email: true,
//         accounts: { where: { providerId: "credential" }, select: { id: true } },
//       },
//     })
//     const existingByEmail = new Map(
//       existing.map((u) => [u.email.toLowerCase(), { id: u.id, hasCredential: u.accounts.length > 0 }]),
//     )

//     // Resolve ids up front and hash passwords outside the transaction
//     // (scrypt is slow; we do not want to hold a DB transaction open for it).
//     const plan = await Promise.all(
//       data.users.map(async (user) => {
//         const key = user.email.toLowerCase()
//         const found = existingByEmail.get(key)
//         const needsAccount = !found?.hasCredential
//         return {
//           user: { ...user, email: key },
//           id: found?.id ?? randomUUID(),
//           isNew: !found,
//           needsAccount,
//           passwordHash: needsAccount
//             ? await hashPassword(buildInitialPassword(user, env.SEED_INTERNAL_PASSWORD))
//             : null,
//         }
//       }),
//     )
//     const idByEmail = new Map(plan.map((p) => [p.user.email, p.id]))

//     const result = await prisma.$transaction(
//       async (tx) => {
//         // 1. Users (+ credential accounts)
//         for (const p of plan) {
//           const { user } = p
//           const forceChange = p.needsAccount && FORCE_PASSWORD_CHANGE_FOR_NEW_ACCOUNTS

//           await tx.user.upsert({
//             where: { email: user.email },
//             create: {
//               id: p.id,
//               name: user.name,
//               email: user.email,
//               emailVerified: user.emailVerified,
//               role: user.role,
//               employeeCode: user.employeeCode,
//               banned: user.banned,
//               mustChangePassword: forceChange ? true : user.mustChangePassword,
//             },
//             // Existing users: refresh profile data only. Never reset passwords,
//             // ban state or login-security fields on a re-run.
//             update: {
//               name: user.name,
//               role: user.role,
//               employeeCode: user.employeeCode,
//               ...(forceChange ? { mustChangePassword: true } : {}),
//             },
//           })

//           if (p.needsAccount && p.passwordHash) {
//             // Better Auth email+password account: accountId = userId, providerId = "credential"
//             await tx.account.create({
//               data: {
//                 id: randomUUID(),
//                 accountId: p.id,
//                 providerId: "credential",
//                 userId: p.id,
//                 password: p.passwordHash,
//               },
//             })
//           }
//         }

//         // 2. Projects
//         for (const project of data.projects) {
//           await tx.project.upsert({
//             where: { name: project.name },
//             create: { name: project.name },
//             update: {},
//           })
//         }
//         const projects = await tx.project.findMany({
//           where: { name: { in: data.projects.map((p) => p.name) } },
//           select: { id: true, name: true },
//         })
//         const projectIdByName = new Map(projects.map((p) => [p.name, p.id]))

//         // 3. Teams (+ which projects each team works on)
//         const teamIdByName = new Map<string, string>()
//         for (const team of data.teams) {
//           const supervisorId = idByEmail.get(team.supervisorEmail.toLowerCase())
//           if (!supervisorId) throw new Error(`No supervisor id for team "${team.name}"`)

//           const saved = await tx.team.upsert({
//             where: { name: team.name },
//             create: { name: team.name, supervisorId },
//             update: { supervisorId },
//             select: { id: true },
//           })
//           teamIdByName.set(team.name, saved.id)

//           await tx.projectTeam.createMany({
//             data: team.projects.map((projectName) => {
//               const projectId = projectIdByName.get(projectName)
//               if (!projectId) throw new Error(`Unknown project "${projectName}"`)
//               return { projectId, teamId: saved.id }
//             }),
//             skipDuplicates: true,
//           })
//         }

//         // 4. Team membership
//         let membersAssigned = 0
//         for (const p of plan) {
//           if (!p.user.teamName) continue
//           const teamId = teamIdByName.get(p.user.teamName)
//           if (!teamId) throw new Error(`Unknown team "${p.user.teamName}"`)
//           await tx.user.update({ where: { id: p.id }, data: { teamId } })
//           membersAssigned++
//         }

//         // 5. Audit trail (system action, no actor)
//         await tx.auditLog.create({
//           data: { actorId: null, action: "seed.run", entityType: "User" },
//         })

//         return { membersAssigned }
//       },
//       { timeout: 120_000, maxWait: 10_000 },
//     )

//     const created = plan.filter((p) => p.isNew).length
//     console.log("Seed finished")
//     console.log(`  users:    ${plan.length} (${created} created, ${plan.length - created} already existed)`)
//     console.log(`  accounts: ${plan.filter((p) => p.needsAccount).length} created`)
//     console.log(`  projects: ${data.projects.length}`)
//     console.log(`  teams:    ${data.teams.length}`)
//     console.log(`  members:  ${result.membersAssigned} assigned to a team`)
//   } finally {
//     await prisma.$disconnect()
//   }
// }

// main().catch((error: unknown) => {
//   console.error("Seed failed:", error instanceof Error ? error.message : error)
//   process.exit(1)
// })