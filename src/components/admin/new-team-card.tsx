"use client";

import { useRouter } from "next/navigation";

import { CreateTeamForm } from "@/components/admin/create-team-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/** Client wrapper: the server page can't pass an onSuccess function to the form. */
export function NewTeamCard({
  supervisors,
}: {
  supervisors: { id: string; name: string }[];
}) {
  const router = useRouter();

  return (
    <Card>
      <CardHeader>
        <CardTitle>بيانات الفريق</CardTitle>
        <CardDescription>
          لكل فريق مشرف واحد، ويمكن للمشرف إدارة عدة فرق.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <CreateTeamForm
          supervisors={supervisors}
          onSuccess={() => {
            router.push("/admin/teams");
            router.refresh(); // re-fetch the teams list
          }}
        />
      </CardContent>
    </Card>
  );
}
