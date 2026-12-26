"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2, Send } from "lucide-react";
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
import { FieldError } from "@/components/ui/field";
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
    <form
      dir="rtl"
      onSubmit={(e) => e.preventDefault()}
      className="min-h-dvh bg-background"
    >
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 bg-background/80 px-4 backdrop-blur">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
        >
          <ArrowRight />
          رجوع
        </Button>

        <div className="flex items-center gap-2">
          {!needsReview && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isPending}
              onClick={() => save("draft")}
            >
              حفظ كمسودة
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            disabled={isPending}
            onClick={() => save("submit")}
          >
            {isPending ? <Loader2 className="animate-spin" /> : <Send />}
            إرسال للمراجعة
          </Button>
        </div>
      </header>

      <div className="mx-auto w-full max-w-4xl pt-12">
        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <div className="mb-6 px-[54px]">
              <textarea
                {...field}
                rows={1}
                autoFocus={!solution}
                aria-label="عنوان الحل"
                aria-invalid={fieldState.invalid}
                placeholder="بدون عنوان"
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  document
                    .querySelector<HTMLElement>(
                      ".solution-editor [contenteditable='true']",
                    )
                    ?.focus();
                }}
                className="field-sizing-content w-full resize-none border-0 bg-transparent p-0 text-3xl leading-normal font-bold outline-none placeholder:text-muted-foreground/40 sm:text-4xl"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </div>
          )}
        />

        <Controller
          name="content"
          control={form.control}
          render={({ field, fieldState }) => (
            <>
              {fieldState.invalid && (
                <div className="mb-3 px-[54px]">
                  <FieldError errors={[fieldState.error]} />
                </div>
              )}
              <SolutionBlockEditor
                initialContent={solution?.content}
                onChange={field.onChange}
              />
            </>
          )}
        />
      </div>
    </form>
  );
}