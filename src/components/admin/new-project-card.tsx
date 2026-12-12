"use client";

import { useRouter } from "next/navigation";

import { CreateProjectForm } from "@/components/admin/create-project-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/** Client wrapper: the server page can't pass an onSuccess function to the form. */
export function NewProjectCard({
  teams,
}: {
  teams: { id: string; name: string }[];
}) {
  const router = useRouter();

  return (
    <Card>
      <CardHeader>
        <CardTitle>بيانات المشروع</CardTitle>
        <CardDescription>
          يجب اختيار فريق واحد على الأقل للمشروع.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <CreateProjectForm
          teams={teams}
          onSuccess={() => {
            router.push("/admin/projects");
            router.refresh(); // re-fetch the projects list
          }}
        />
      </CardContent>
    </Card>
  );
}
