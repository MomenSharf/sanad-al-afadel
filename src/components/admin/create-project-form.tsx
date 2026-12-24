"use client";

import { useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { createProjectAction } from "@/actions/project-actions";
import { FormInput, FormSwitch, FormTextarea } from "@/components/form-fields";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field";
import { createProjectSchema } from "@/lib/validations/project";
import { useRouter } from "next/navigation";

type ProjectInput = z.input<typeof createProjectSchema>;
type ProjectData = z.output<typeof createProjectSchema>;

type Props = {
  /** Active teams that can be attached to the project */
  teams: { id: string; name: string }[];
};

export function CreateProjectForm({ teams }: Props) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter()

  const form = useForm<ProjectInput, unknown, ProjectData>({
    resolver: zodResolver(createProjectSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      description: "",
      teamIds: [],
      isActive: true,
    },
  });

  function onSubmit(values: ProjectData) {
    startTransition(async () => {
      const result = await createProjectAction(values);

      if (result.ok) {
        toast.success("تم إنشاء المشروع بنجاح");
        form.reset();
        router.push('/admin/teams')
        router.refresh()

        return;
      }

      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          form.setError(field as keyof ProjectInput, { message });
        }
      }
      toast.error(result.message ?? "تعذر إنشاء المشروع");
    });
  }

  return (
    <form
      id="create-project-form"
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <FieldGroup>
        <FormInput control={form.control} name="name" label="اسم المشروع" />

        <FormTextarea
          control={form.control}
          name="description"
          label="الوصف (اختياري)"
          description="حتى 500 حرف."
        />

        {/* Teams: checkbox group bound to a string[] (no shared component for this yet) */}
        <Controller
          name="teamIds"
          control={form.control}
          render={({ field, fieldState }) => (
            <FieldSet data-invalid={fieldState.invalid}>
              <FieldLegend variant="label">فرق المشروع</FieldLegend>
              <FieldDescription>
                اختر فريقًا واحدًا على الأقل. أعضاء هذه الفرق سيعملون على المشروع.
              </FieldDescription>

              {teams.length === 0 ? (
                <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                  لا توجد فرق نشطة. أنشئ فريقًا أولًا.
                </p>
              ) : (
                <FieldGroup className="max-h-60 gap-3 overflow-y-auto rounded-lg border p-4">
                  {teams.map((team) => {
                    if (!field.value) return null;

                    const checked = field.value.includes(team.id);
                    return (
                      <Field
                        key={team.id}
                        orientation="horizontal"
                        data-invalid={fieldState.invalid}
                      >
                        <Checkbox
                          id={`team-${team.id}`}
                          name={field.name}
                          checked={checked}
                          aria-invalid={fieldState.invalid}
                          onCheckedChange={(value) => {
                            if (!field.value) return null;
                            field.onChange(
                              value
                                ? [...field.value, team.id]
                                : field.value.filter((id) => id !== team.id),
                            );
                          }}
                        />
                        <FieldLabel
                          htmlFor={`team-${team.id}`}
                          className="font-normal"
                        >
                          {team.name}
                        </FieldLabel>
                      </Field>
                    );
                  })}
                </FieldGroup>
              )}

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </FieldSet>
          )}
        />

        <FieldSeparator />

        <FormSwitch
          control={form.control}
          name="isActive"
          label="مشروع نشط"
          description="المشاريع لا تُحذف، بل يتم إيقافها فقط."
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
          <Button type="submit" form="create-project-form" disabled={isPending}>
            {isPending ? "جارٍ الإنشاء..." : "إنشاء المشروع"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
