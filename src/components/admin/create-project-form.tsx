"use client";

import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { z } from "zod";

import { projectSchema } from "@/lib/validations/user";
import { createProjectAction } from "@/actions/projects";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field";

type ProjectInput = z.input<typeof projectSchema>;
type ProjectData = z.output<typeof projectSchema>;

type Props = {
  /** Active teams that can be attached to the project */
  teams: { id: string; name: string }[];
  onSuccess?: () => void;
};

export function CreateProjectForm({ teams, onSuccess }: Props) {
  const [isPending, startTransition] = useTransition();

  const form = useForm<ProjectInput, unknown, ProjectData>({
    resolver: zodResolver(projectSchema),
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
        onSuccess?.();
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
    <form id="create-project-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>اسم المشروع</FieldLabel>
              <Input
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>الوصف (اختياري)</FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                rows={4}
                className="resize-none"
              />
              <FieldDescription>حتى 500 حرف.</FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Teams: checkbox group bound to a string[] */}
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
                    const checked = field.value.includes(team.id);
                    return (
                      <Field key={team.id} orientation="horizontal" data-invalid={fieldState.invalid}>
                        <Checkbox
                          id={`team-${team.id}`}
                          name={field.name}
                          checked={checked}
                          aria-invalid={fieldState.invalid}
                          onCheckedChange={(value) =>
                            field.onChange(
                              value
                                ? [...field.value, team.id]
                                : field.value.filter((id) => id !== team.id),
                            )
                          }
                        />
                        <FieldLabel htmlFor={`team-${team.id}`} className="font-normal">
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

        <Controller
          name="isActive"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field orientation="horizontal" data-invalid={fieldState.invalid}>
              <FieldContent>
                <FieldLabel htmlFor={field.name}>مشروع نشط</FieldLabel>
                <FieldDescription>المشاريع لا تُحذف، بل يتم إيقافها فقط.</FieldDescription>
              </FieldContent>
              <Switch
                id={field.name}
                name={field.name}
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </Field>
          )}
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
