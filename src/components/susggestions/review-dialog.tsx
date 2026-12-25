"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, SquarePen } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SuggestionStatus } from "@/generated/prisma/enums";
import { reviewSuggestion } from "@/actions/suggestions-actions";
import { ReviewSuggestionInput, reviewSuggestionSchema } from "@/lib/validations/suggestion";
import { statusLabels } from "@/lib/suggestions/labels";



type ReviewDialogProps = {
  suggestion: {
    id: string;
    title: string;
    status: SuggestionStatus;
    reviewNote: string | null;
  };
};

export function ReviewDialog({ suggestion }: ReviewDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const defaultValues: ReviewSuggestionInput = {
    id: suggestion.id,
    status: suggestion.status,
    reviewNote: suggestion.reviewNote ?? "",
  };

  const form = useForm<ReviewSuggestionInput>({
    resolver: zodResolver(reviewSuggestionSchema),
    defaultValues,
  });

  function onOpenChange(next: boolean) {
    if (isPending) return;
    if (next) form.reset(defaultValues); // أحدث بيانات عند كل فتح
    setOpen(next);
  }

  function onSubmit(values: ReviewSuggestionInput) {
    startTransition(async () => {
      const result = await reviewSuggestion(values);

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success("تم حفظ المراجعة");
      setOpen(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <SquarePen className="size-4" />
          مراجعة
        </Button>
      </DialogTrigger>

      <DialogContent dir="rtl" className="sm:max-w-md">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>مراجعة الاقتراح</DialogTitle>
          <DialogDescription className="line-clamp-2">{suggestion.title}</DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FieldGroup>
            <Controller
              name="status"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`status-${suggestion.id}`}>الحالة</FieldLabel>
                  <Select dir="rtl" value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id={`status-${suggestion.id}`} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(SuggestionStatus).map((status) => (
                        <SelectItem key={status} value={status}>
                          {statusLabels[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="reviewNote"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`note-${suggestion.id}`}>ملاحظة المراجعة</FieldLabel>
                  <Textarea
                    {...field}
                    id={`note-${suggestion.id}`}
                    rows={4}
                    placeholder="تظهر لصاحب الاقتراح"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              disabled={isPending}
              onClick={() => setOpen(false)}
            >
              إلغاء
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="size-4 animate-spin" />}
              حفظ
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
