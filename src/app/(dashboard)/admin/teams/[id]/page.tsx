import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Pencil, UserCog, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth-lib/session";
import { getTeam } from "@/lib/queries/teams";
import { UsersTable } from "@/components/admin/users-table";

export default async function TeamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [actor, team] = await Promise.all([requireUser(), getTeam(id)]);

  if (!team) notFound();

  const canEdit = actor.role?.toUpperCase() === "ADMIN";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 md:p-6">
      <Button asChild variant="ghost" size="sm">
        <Link href="/teams">
          <ArrowRight className="size-4" />
          رجوع للفرق
        </Link>
      </Button>

      <header className="flex flex-wrap items-center gap-4">
        <div className="rounded-xl bg-primary/10 p-4">
          <Users className="size-8 text-primary" />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <h1 className="truncate text-2xl font-bold">{team.name}</h1>
          <Link
            href={`/users/${team.supervisor.id}`}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <UserCog className="size-4" />
            المشرف: {team.supervisor.name}
          </Link>
        </div>

        {canEdit && (
          <Button asChild>
            <Link href={`/admin/teams/${team.id}/edit`}>
              <Pencil className="size-4" />
              تعديل الفريق
            </Link>
          </Button>
        )}
      </header>

      <Card>
        <CardHeader>
          <CardTitle>أعضاء الفريق ({team.members.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <UsersTable users={team.members} />
        </CardContent>
      </Card>
    </div>
  );
}