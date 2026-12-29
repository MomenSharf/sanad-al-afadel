import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, FolderKanban, UserCheck, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProject } from "@/lib/queries/projects";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProject(id);

  if (!project) notFound();

  const teams = project.teams.map(({ team }) => team);
  const membersCount = teams.reduce((sum, team) => sum + team._count.members, 0);

  const stats = [
    { label: "عدد الفرق", value: teams.length, icon: Users },
    { label: "عدد الأعضاء", value: membersCount, icon: UserCheck },
  ];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-4 md:p-6">
      <Button asChild variant="ghost" size="sm">
        <Link href="/projects">
          <ArrowRight className="size-4" />
          رجوع للمشاريع
        </Link>
      </Button>

      <div className="flex items-center gap-4">
        <div className="rounded-xl bg-primary/10 p-4">
          <FolderKanban className="size-8 text-primary" />
        </div>
        <h1 className="min-w-0 truncate text-2xl font-bold">{project.name}</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="text-3xl font-bold">{value}</p>
              </div>
              <Icon className="size-8 text-muted-foreground" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>الفرق</CardTitle>
        </CardHeader>
        <CardContent>
          {teams.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              لا توجد فرق في هذا المشروع بعد
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {teams.map((team) => (
                <li key={team.id}>
                  <Link
                    href={`/admin/teams/${team.id}`}
                    className="block space-y-2 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="min-w-0 truncate font-semibold">{team.name}</p>
                      <Badge variant="secondary">الأعضاء: {team._count.members}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      المشرف: {team.supervisor?.name ?? "—"}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}