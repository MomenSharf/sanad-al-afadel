import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { randomUUID } from "node:crypto";

import { PrismaClient } from "../src/generated/prisma/client";
import { Role } from "../src/generated/prisma/enums";
import data from "./data/seed-data.json";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

// Check the JSON before writing anything to the database
function validateData() {
  const errors: string[] = [];
  const emails = new Set<string>();
  const codes = new Set<string>();
  const projectNames = new Set(data.projects.map((p) => p.name));
  const teamNames = new Set(data.teams.map((t) => t.name));

  for (const user of data.users) {
    if (emails.has(user.email)) errors.push(`Duplicate email: ${user.email}`);
    if (codes.has(user.employeeCode))
      errors.push(`Duplicate employee code: ${user.employeeCode}`);
    if (!(user.role in Role))
      errors.push(`Unknown role "${user.role}": ${user.email}`);
    if (user.teamName && !teamNames.has(user.teamName))
      errors.push(`Unknown team "${user.teamName}": ${user.email}`);

    emails.add(user.email);
    codes.add(user.employeeCode);
  }

  for (const team of data.teams) {
    const supervisor = data.users.find((u) => u.email === team.supervisorEmail);

    if (supervisor?.role !== Role.SUPERVISOR)
      errors.push(`Invalid supervisor for team: ${team.name}`);

    for (const project of team.projects) {
      if (!projectNames.has(project))
        errors.push(`Unknown project "${project}" in team: ${team.name}`);
    }
  }

  if (errors.length) {
    throw new Error(`Invalid seed data:\n${errors.join("\n")}`);
  }
}

async function main() {
  const password = process.env.SEED_PASSWORD;

  if (!password || password.length < 8) {
    throw new Error("Set SEED_PASSWORD in .env (at least 8 characters)");
  }

  validateData();

  // 1. Users and their login accounts (teams need the supervisors first)
  const userIds = new Map<string, string>();

  for (const item of data.users) {
    const profile = {
      name: item.name,
      role: item.role as Role,
      employeeCode: item.employeeCode,
    };

    const user = await prisma.user.upsert({
      where: { email: item.email },
      update: profile,
      create: {
        ...profile,
        id: randomUUID(),
        email: item.email,
        emailVerified: item.emailVerified,
        banned: item.banned,
      },
    });

    userIds.set(item.email, user.id);

    await prisma.account.upsert({
      where: {
        providerId_accountId: { providerId: "credential", accountId: user.id },
      },
      update: {}, // never overwrite an existing password
      create: {
        id: randomUUID(),
        providerId: "credential",
        accountId: user.id,
        userId: user.id,
        password: await hashPassword(password),
      },
    });
  }

  console.log(`Users: ${userIds.size}`);

  // 2. Projects
  const projectIds = new Map<string, string>();

  for (const { name } of data.projects) {
    const project = await prisma.project.upsert({
      where: { name },
      update: {},
      create: { name },
    });

    projectIds.set(name, project.id);
  }

  console.log(`Projects: ${projectIds.size}`);

  // 3. Teams and their projects
  const teamIds = new Map<string, string>();

  for (const item of data.teams) {
    const supervisorId = userIds.get(item.supervisorEmail)!;

    const team = await prisma.team.upsert({
      where: { name: item.name },
      update: { supervisorId },
      create: { name: item.name, supervisorId },
    });

    teamIds.set(item.name, team.id);

    for (const projectName of item.projects) {
      const projectId = projectIds.get(projectName)!;

      await prisma.projectTeam.upsert({
        where: { projectId_teamId: { projectId, teamId: team.id } },
        update: {},
        create: { projectId, teamId: team.id },
      });
    }
  }

  console.log(`Teams: ${teamIds.size}`);

  // 4. Put each member in their team
  for (const item of data.users) {
    if (!item.teamName) continue;

    await prisma.user.update({
      where: { email: item.email },
      data: { teamId: teamIds.get(item.teamName)! },
    });
  }

  console.log("Seed completed ✅");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());