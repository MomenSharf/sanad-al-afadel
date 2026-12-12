"use client";

import { useRouter } from "next/navigation";

import { CreateUserForm } from "@/components/admin/create-user-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/** Client wrapper: the server page can't pass an onSuccess function to the form. */
export function NewUserCard({
  teams,
}: {
  teams: { id: string; name: string }[];
}) {
  const router = useRouter();

  return (
    <Card>
      <CardHeader>
        <CardTitle>بيانات المستخدم</CardTitle>
        <CardDescription>يمكنك ترك الحقول الاختيارية فارغة.</CardDescription>
      </CardHeader>
      <CardContent>
        <CreateUserForm
          teams={teams}
          onSuccess={() => {
            router.push("/admin/users");
            router.refresh(); // re-fetch the users list
          }}
        />
      </CardContent>
    </Card>
  );
}
