"use client";

import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { z } from "zod";

import { teamSchema } from "@/lib/validations/user";
import { createTeamAction } from "@/actions/teams";

import { Button } from "@/components/ui/button";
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
  FieldSeparator,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type TeamInput = z.input<typeof teamSchema>;
type TeamData = z.output<typeof teamSchema>;

type Props = {
  /** Active users with role SUPERVISOR */
  supervisors: { id: string; name: string }[];
  onSuccess?: () => void;
};

export function CreateTeamForm({ supervisors, onSuccess }: Props) {
  const [isPending, startTransition] = useTransition();

  const form = useForm<TeamInput, unknown, TeamData>({
    resolver: zodResolver(teamSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      description: "",
      supervisorId: "",
      isActive: true,
    },
  });

  function onSubmit(values: TeamData) {
    startTransition(async () => {
      const result = await createTeamAction(values);

      if (result.ok) {
        toast.success("تم إنشاء الفريق بنجاح");
        form.reset();
        onSuccess?.();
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
    <form id="create-team-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>اسم الفريق</FieldLabel>
              <Input
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder="مثال: فريق التحصيل - القاهرة"
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="supervisorId"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>المشرف المسؤول</FieldLabel>
              <Select
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                disabled={supervisors.length === 0}
              >
                <SelectTrigger
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  className="w-full"
                  onBlur={field.onBlur}
                >
                  <SelectValue placeholder="اختر المشرف" />
                </SelectTrigger>
                <SelectContent>
                  {supervisors.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>
                {supervisors.length === 0
                  ? "لا يوجد مشرفون نشطون. أنشئ مستخدمًا بصلاحية مشرف أولًا."
                  : "لكل فريق مشرف واحد، ويمكن للمشرف إدارة عدة فرق."}
              </FieldDescription>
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

        <FieldSeparator />

        <Controller
          name="isActive"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field orientation="horizontal" data-invalid={fieldState.invalid}>
              <FieldContent>
                <FieldLabel htmlFor={field.name}>فريق نشط</FieldLabel>
                <FieldDescription>
                  الفرق غير النشطة لا تظهر عند اختيار فرق المشروع.
                </FieldDescription>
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
          <Button type="submit" form="create-team-form" disabled={isPending}>
            {isPending ? "جارٍ الإنشاء..." : "إنشاء الفريق"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
