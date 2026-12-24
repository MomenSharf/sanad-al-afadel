"use client";

import { useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import {
  createProjectAction,
  updateProjectAction,
} from "@/actions/project-actions";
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
import {
  createProjectSchema,
  updateProjectSchema,
} from "@/lib/validations/project";
import { useRouter } from "next/navigation";

type ProjectInput = z.input<typeof createProjectSchema>;
type ProjectData = z.output<typeof createProjectSchema>;

/** Shape of an existing project passed in edit mode. */
type ProjectToEdit = {
  id: string;
  name: string;
  description?: string | null;
  teamIds: string[];
  isActive: boolean;
};

type Props = {
  /** Active teams that can be attached to the project */
  teams: { id: string; name: string }[];
  /** Pass a project to switch the form into edit mode. Omit it to create. */
  project?: ProjectToEdit;
};

const CREATE_DEFAULTS: ProjectInput = {
  name: "",
  description: "",
  teamIds: [],
  isActive: true,
};

function getDefaults(project?: ProjectToEdit): ProjectInput {
  if (!project) return CREATE_DEFAULTS;

  return {
    name: project.name,
    description: project.description ?? "",
    teamIds: project.teamIds,
    isActive: project.isActive,
  };
}

export function ProjectForm({ teams, project }: Props) {
  const isEdit = !!project;
  const formId = isEdit ? "edit-project-form" : "create-project-form";
  const [isPending, startTransition] = useTransition();

  const router = useRouter()

  const form = useForm<ProjectInput, unknown, ProjectData>({
    resolver: zodResolver(
      isEdit ? updateProjectSchema : createProjectSchema,
    ) as Resolver<ProjectInput, unknown, ProjectData>,
    mode: "onTouched",
    defaultValues: getDefaults(project),
  });

  function onSubmit(values: ProjectData) {
    startTransition(async () => {
      const result = project
        ? await updateProjectAction({ projectId: project.id, ...values })
        : await createProjectAction(values);

      if (result.ok) {
        toast.success(
          isEdit ? "تم تحديث المشروع بنجاح" : "تم إنشاء المشروع بنجاح",
        );

        // create: clear the form. edit: keep the saved values as the new baseline.
        form.reset(
          isEdit ? getDefaults({ ...project, ...values }) : CREATE_DEFAULTS,
        );
        router.push('/admin/projects')
        return
      }

      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          form.setError(field as keyof ProjectInput, { message });
        }
      }
      toast.error(
        result.message ??
          (isEdit ? "تعذر تحديث المشروع" : "تعذر إنشاء المشروع"),
      );
    });
  }

  return (
    <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate>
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
          render={({ field, fieldState }) => {
            const selected = field.value ?? [];

            return (
              <FieldSet data-invalid={fieldState.invalid}>
                <FieldLegend variant="label">فرق المشروع</FieldLegend>
                <FieldDescription>
                  اختر فريقًا واحدًا على الأقل. أعضاء هذه الفرق سيعملون على
                  المشروع.
                </FieldDescription>

                {teams.length === 0 ? (
                  <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                    لا توجد فرق نشطة. أنشئ فريقًا أولًا.
                  </p>
                ) : (
                  <FieldGroup className="max-h-60 gap-3 overflow-y-auto rounded-lg border p-4">
                    {teams.map((team) => (
                      <Field
                        key={team.id}
                        orientation="horizontal"
                        data-invalid={fieldState.invalid}
                      >
                        <Checkbox
                          id={`${formId}-team-${team.id}`}
                          name={field.name}
                          checked={selected.includes(team.id)}
                          aria-invalid={fieldState.invalid}
                          onCheckedChange={(value) =>
                            field.onChange(
                              value
                                ? [...selected, team.id]
                                : selected.filter((id) => id !== team.id),
                            )
                          }
                        />
                        <FieldLabel
                          htmlFor={`${formId}-team-${team.id}`}
                          className="font-normal"
                        >
                          {team.name}
                        </FieldLabel>
                      </Field>
                    ))}
                  </FieldGroup>
                )}

                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </FieldSet>
            );
          }}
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
          <Button type="submit" form={formId} disabled={isPending}>
            {isPending
              ? isEdit
                ? "جارٍ الحفظ..."
                : "جارٍ الإنشاء..."
              : isEdit
                ? "حفظ التعديلات"
                : "إنشاء المشروع"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
