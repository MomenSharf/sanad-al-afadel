"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Tag, Type } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { createSuggestionAction } from "@/actions/suggestions-actions";
import { FormInput, FormSelect } from "@/components/form-fields";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import {
  createSuggestionSchema,
  type CreateSuggestionData,
  type CreateSuggestionInput,
} from "@/lib/validations/suggestion";
import { categoryLabels } from "@/lib/suggestions/labels";

const CATEGORY_OPTIONS = Object.entries(categoryLabels).map(
  ([value, label]) => ({ value, label }),
);

export function CreateSuggestionForm() {
  const router = useRouter();

  const form = useForm<CreateSuggestionInput, unknown, CreateSuggestionData>({
    resolver: zodResolver(createSuggestionSchema),
    mode: "onTouched",
    defaultValues: { title: "", description: "", category: "OTHER" },
  });

  const { control } = form;
  const { isSubmitting } = form.formState;

  async function onSubmit(values: CreateSuggestionData) {
    const result = await createSuggestionAction(values);

    if (!result.ok) {
      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        form.setError(field as keyof CreateSuggestionInput, { message });
      }
      toast.error(result.message);
      return;
    }

    toast.success("تم إرسال اقتراحك بنجاح");
    router.push("/suggestions");
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <FormInput
          control={control}
          name="title"
          label="عنوان الاقتراح"
          placeholder="مثال: تحسين آلية توزيع العملاء"
          icon={Type}
        />

        <FormSelect
          control={control}
          name="category"
          label="التصنيف"
          placeholder="اختر التصنيف"
          icon={Tag}
          options={CATEGORY_OPTIONS}
        />

        <Controller
          control={control}
          name="description"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>الوصف</FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                rows={6}
                maxLength={2000}
                placeholder="اشرح المشكلة والحل المقترح والفائدة المتوقعة"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Field orientation="horizontal" className="justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isSubmitting}
          >
            إلغاء
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "جاري الإرسال..." : "إرسال الاقتراح"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}