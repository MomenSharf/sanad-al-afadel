"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { z } from "zod";


import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldSeparator } from "@/components/ui/field";
import {
  FormInput,
  FormSelect,
  FormSwitch,
  FormTextarea,
} from "@/components/form-fields";
import { createTeamSchema } from "@/lib/validations/team";
import { createTeamAction } from "@/actions/team-actions";
import { useRouter } from "next/navigation";

type TeamInput = z.input<typeof createTeamSchema>;
type TeamData = z.output<typeof createTeamSchema>;

type Props = {
  /** Active users with role SUPERVISOR */
  supervisors: { id: string; name: string }[];
};

export function CreateTeamForm({ supervisors }: Props) {
  const [isPending, startTransition] = useTransition();

  const router = useRouter()

  const form = useForm<TeamInput, unknown, TeamData>({
    resolver: zodResolver(createTeamSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      description: "",
      supervisorId: "",
      isActive: true
    },
  });

  const supervisorOptions = supervisors.map((s) => ({
    value: s.id,
    label: s.name,
  }));

  function onSubmit(values: TeamData) {
    startTransition(async () => {
      const result = await createTeamAction(values);

      if (result.ok) {
        toast.success("تم إنشاء الفريق بنجاح");
        form.reset();
        router.push('/admin/teams')
        router.refresh()
        return;
      }

      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          form.setError(field as keyof TeamInput, { message });
        }
      }
      toast.error(result.message ?? "تعذر إنشاء الفريق");
    });
  }

  return (
    <form
      id="create-team-form"
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <FieldGroup>
        <FormInput
          control={form.control}
          name="name"
          label="اسم الفريق"
          placeholder="مثال: فريق التحصيل - القاهرة"
        />

        <FormSelect
          control={form.control}
          name="supervisorId"
          label="المشرف المسؤول"
          placeholder="اختر المشرف"
          options={supervisorOptions}
          disabled={supervisors.length === 0}
          description={
            supervisors.length === 0
              ? "لا يوجد مشرفون نشطون. أنشئ مستخدمًا بصلاحية مشرف أولًا."
              : "لكل فريق مشرف واحد، ويمكن للمشرف إدارة عدة فرق."
          }
        />

        <FormTextarea
          control={form.control}
          name="description"
          label="الوصف (اختياري)"
          description="حتى 500 حرف."
        />

        <FieldSeparator />

        <FormSwitch
          control={form.control}
          name="isActive"
          label="فريق نشط"
          description="الفرق غير النشطة لا تظهر عند اختيار فرق المشروع."
        />

        <Field orientation="horizontal" className="justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => form.reset()}
            disabled={isPending}
          >
            إعادة تعيين
          </Button>
          <Button type="submit" form="create-team-form" disabled={isPending}>
            {isPending ? "جارٍ الإنشاء..." : "إنشاء الفريق"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}