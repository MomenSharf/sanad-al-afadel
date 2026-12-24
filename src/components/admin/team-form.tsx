"use client";

import { useTransition } from "react";
import { useForm, type Resolver } from "react-hook-form";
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
import { createTeamSchema, updateTeamSchema } from "@/lib/validations/team";
import { createTeamAction, updateTeamAction } from "@/actions/team-actions";
import { useRouter } from "next/navigation";

type TeamInput = z.input<typeof createTeamSchema>;
type TeamData = z.output<typeof createTeamSchema>;

/** Shape of an existing team passed in edit mode. */
type TeamToEdit = {
  id: string;
  name: string;
  description?: string | null;
  supervisorId?: string | null;
  isActive: boolean;
};

type Props = {
  /** Active users with role SUPERVISOR */
  supervisors: { id: string; name: string }[];
  /** Pass a team to switch the form into edit mode. Omit it to create. */
  team?: TeamToEdit;
};

const CREATE_DEFAULTS: TeamInput = {
  name: "",
  description: "",
  supervisorId: "",
  isActive: true,
};

function getDefaults(team?: TeamToEdit): TeamInput {
  if (!team) return CREATE_DEFAULTS;

  return {
    name: team.name,
    description: team.description ?? "",
    supervisorId: team.supervisorId ?? "",
    isActive: team.isActive,
  };
}

export function TeamForm({ supervisors, team }: Props) {
  const isEdit = !!team;
  const formId = isEdit ? "edit-team-form" : "create-team-form";
  const [isPending, startTransition] = useTransition();

  const router = useRouter()

  const form = useForm<TeamInput, unknown, TeamData>({
    resolver: zodResolver(
      isEdit ? updateTeamSchema : createTeamSchema,
    ) as Resolver<TeamInput, unknown, TeamData>,
    mode: "onTouched",
    defaultValues: getDefaults(team),
  });

  const supervisorOptions = supervisors.map((s) => ({
    value: s.id,
    label: s.name,
  }));

  function onSubmit(values: TeamData) {
    startTransition(async () => {
      const result = team
        ? await updateTeamAction({
          teamId: team.id,
          ...values
        })
        : await createTeamAction(values);

      if (result.ok) {
        toast.success(
          isEdit ? "تم تحديث الفريق بنجاح" : "تم إنشاء الفريق بنجاح",
        );

        // create: clear the form. edit: keep the saved values as the new baseline.
        form.reset(isEdit ? getDefaults({ ...team, ...values }) : CREATE_DEFAULTS);
        router.push('/admin/teams')
        return;
      }

      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          form.setError(field as keyof TeamInput, { message });
        }
      }
      toast.error(
        result.message ??
          (isEdit ? "تعذر تحديث الفريق" : "تعذر إنشاء الفريق"),
      );
    });
  }

  return (
    <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate>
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
          <Button type="submit" form={formId} disabled={isPending}>
            {isPending
              ? isEdit
                ? "جارٍ الحفظ..."
                : "جارٍ الإنشاء..."
              : isEdit
                ? "حفظ التعديلات"
                : "إنشاء الفريق"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
