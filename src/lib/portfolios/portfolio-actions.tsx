"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Briefcase, FileText, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  deletePortfolioAction,
  updatePortfolioAction,
} from "@/actions/portfolios-actions";
import { FormInput } from "@/components/form-fields";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FieldGroup } from "@/components/ui/field";
import {
  updatePortfolioSchema,
  type UpdatePortfolioData,
  type UpdatePortfolioInput,
} from "@/lib/validations/portfolio";

type Props = {
  portfolio: { id: string; name: string; description: string | null };
};

export function PortfolioActions({ portfolio }: Props) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, startDelete] = useTransition();

  const form = useForm<UpdatePortfolioInput, unknown, UpdatePortfolioData>({
    resolver: zodResolver(updatePortfolioSchema),
  });

  function openEdit() {
    form.reset({
      id: portfolio.id,
      name: portfolio.name,
      description: portfolio.description ?? "",
    });
    setEditOpen(true);
  }

  async function onSubmit(values: UpdatePortfolioData) {
    const result = await updatePortfolioAction(values);

    if (!result.ok) {
      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        form.setError(field as keyof UpdatePortfolioInput, { message });
      }
      toast.error(result.message);
      return;
    }

    toast.success("تم تعديل المحفظة");
    setEditOpen(false);
  }

  function onDelete() {
    startDelete(async () => {
      const result = await deletePortfolioAction({ id: portfolio.id });

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success("تم حذف المحفظة");
      setDeleteOpen(false);
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="خيارات المحفظة">
            <MoreVertical className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={openEdit}>
            <Pencil className="size-4" />
            تعديل
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setDeleteOpen(true)}
          >
            <Trash2 className="size-4" />
            حذف
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>تعديل المحفظة</DialogTitle>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
              <FormInput
                control={form.control}
                name="name"
                label="اسم المحفظة"
                icon={Briefcase}
              />
              <FormInput
                control={form.control}
                name="description"
                label="الوصف (اختياري)"
                icon={FileText}
              />
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "جاري الحفظ..." : "حفظ التعديلات"}
              </Button>
            </FieldGroup>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>حذف «{portfolio.name}»؟</AlertDialogTitle>
            <AlertDialogDescription>
              سيتم حذف المحفظة وجميع سجلاتها نهائيًا، ولا يمكن التراجع.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>إلغاء</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={(e) => {
                e.preventDefault(); // keep open until the delete finishes
                onDelete();
              }}
            >
              {isDeleting ? "جاري الحذف..." : "حذف"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}