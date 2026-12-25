"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, SquarePen } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { statusLabels } from "@/lib/solutions/labels";
import { reviewSolutionSchema } from "@/lib/validations/solutions";
import { reviewSolutionAction } from "@/actions/solution-actions";

type Values = z.input<typeof reviewSolutionSchema>;

type Props = {
  solution: { id: string; title: string; updatedAt: Date };
};

export function SolutionReviewDialog({ solution }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const defaultValues: Values = {
    id: solution.id,
    updatedAt: solution.updatedAt.toISOString(),
    status: "APPROVED",
    reviewNote: "",
  };

  const form = useForm<Values>({
    resolver: zodResolver(reviewSolutionSchema),
    defaultValues,
  });

  function onOpenChange(next: boolean) {
    if (isPending) return;
    if (next) form.reset(defaultValues);
    setOpen(next);
  }

  function onSubmit(values: Values) {
    startTransition(async () => {
      const result = await reviewSolutionAction(values);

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
          <DialogTitle>مراجعة الحل</DialogTitle>
          <DialogDescription className="line-clamp-2">
            {solution.title}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FieldGroup>
            <Controller
              name="status"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor={`status-${solution.id}`}>القرار</FieldLabel>
                  <Select dir="rtl" value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id={`status-${solution.id}`} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(["APPROVED", "REJECTED"] as const).map((status) => (
                        <SelectItem key={status} value={status}>
                          {statusLabels[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />

            <Controller
              name="reviewNote"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`note-${solution.id}`}>
                    ملاحظة المراجعة
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id={`note-${solution.id}`}
                    rows={4}
                    placeholder="تظهر لصاحب الحل (مطلوبة عند الرفض)"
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