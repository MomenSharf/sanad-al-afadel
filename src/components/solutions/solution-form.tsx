"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import {
  createSolutionAction,
  updateSolutionAction,
} from "@/actions/solution-actions";
import {
  EditorContent,
  SolutionBlockEditor,
} from "@/components/solutions/solution-block-editor";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SolutionStatus } from "@/generated/prisma/enums";
import { createSolutionSchema } from "@/lib/validations/solutions";

type Values = z.input<typeof createSolutionSchema>;
type Props = {
  solution?: {
    id: string;
    title: string;
    content: EditorContent;
    status: SolutionStatus;
  };
};

export function SolutionForm({ solution }: Props) {
  const needsReview =
    solution?.status === "PENDING" || solution?.status === "APPROVED";

  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const form = useForm<Values>({
    resolver: zodResolver(createSolutionSchema),
    defaultValues: {
      title: solution?.title ?? "",
      content: solution?.content ?? [],
      intent: "draft",
    },
  });

  const onSubmit = (values: Values) => {
    startTransition(async () => {
      try {
        const result = solution
          ? await updateSolutionAction({ ...values, id: solution.id })
          : await createSolutionAction(values);

        if (!result.ok) {
          toast.error(result.message);
          return;
        }

        toast.success(
          result.data.status === "PENDING"
            ? "تم الحفظ وإرسال الحل للمراجعة"
            : "تم الحفظ",
        );
        router.push(`/solutions/${result.data.id}`);
      } catch {
        toast.error("تعذر الاتصال بالخادم، حاول مرة أخرى");
      }
    });
  };

  const save = (intent: Values["intent"]) => {
    form.setValue("intent", intent);
    void form.handleSubmit(onSubmit)();
  };

  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
      <FieldGroup>
        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="title">عنوان الحل</FieldLabel>
              <Input
                {...field}
                id="title"
                aria-invalid={fieldState.invalid}
                placeholder="اكتب عنوانًا واضحًا"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="content"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>تفاصيل الحل</FieldLabel>
              <div className="min-h-64 rounded-md border py-3">
                <SolutionBlockEditor
                  initialContent={solution?.content}
                  onChange={field.onChange}
                />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={isPending}
          onClick={() => save("submit")}
        >
          إرسال للمراجعة
        </Button>
        {!needsReview && (
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => save("draft")}
          >
            حفظ كمسودة
          </Button>
        )}
      </div>
    </form>
  );
}
