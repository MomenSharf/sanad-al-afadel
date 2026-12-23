"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Briefcase, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { createPortfolioAction } from "@/actions/portfolios-actions";
import { FormInput } from "@/components/form-fields";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  createPortfolioSchema,
  type CreatePortfolioData,
  type CreatePortfolioInput,
} from "@/lib/validations/portfolio";

type Column = { key: string; label: string };

async function readHeaders(file: File): Promise<Column[]> {
  const XLSX = await import("xlsx");
  const workbook = XLSX.read(await file.arrayBuffer(), { sheetRows: 20 });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const [header = []] = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: "",
    blankrows: false,
  });

  // same keys as parseExcel on the server
  return Array.from(header, (label, i) => ({
    key: `col_${i + 1}`,
    label: String(label ?? "").trim() || `عمود ${i + 1}`,
  }));
}

export function CreatePortfolioForm() {
  const router = useRouter();
  const [columns, setColumns] = useState<Column[]>([]);
  const form = useForm<CreatePortfolioInput, unknown, CreatePortfolioData>({
    resolver: zodResolver(createPortfolioSchema),
    defaultValues: { name: "", description: "", searchable: [] },
  });

  const { control } = form;
  const { isSubmitting } = form.formState;

  async function onFileChange(file?: File) {
    setColumns([]);
    form.setValue("searchable", []);
    if (!file) return;

    try {
      const headers = await readHeaders(file);
      setColumns(headers);
      form.setValue(
        "searchable",
        headers.map((c) => c.key),
      );
    } catch {
      toast.error("تعذر قراءة الملف");
    }
  }

  async function onSubmit(values: CreatePortfolioData) {
    const formData = new FormData();
    formData.set("name", values.name);
    formData.set("description", values.description ?? "");
    formData.set("file", values.file);
    values.searchable.forEach((key) => formData.append("searchable", key));

    const result = await createPortfolioAction(formData);

    if (!result.ok) {
      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        form.setError(field as keyof CreatePortfolioInput, { message });
      }
      toast.error(result.message);
      return;
    }

    toast.success("تمت إضافة المحفظة بنجاح");
    router.push("/tools/portfolios");
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <FormInput
          control={control}
          name="name"
          label="اسم المحفظة"
          placeholder="محفظة البنك - ديسمبر"
          icon={Briefcase}
        />
        <FormInput
          control={control}
          name="description"
          label="الوصف (اختياري)"
          icon={FileText}
        />

        <Controller
          control={control}
          name="file"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="file">ملف Excel</FieldLabel>
              <Input
                id="file"
                type="file"
                accept=".xlsx,.xls"
                ref={field.ref}
                onBlur={field.onBlur}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  field.onChange(file);
                  onFileChange(file);
                }}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.error && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {columns.length > 0 && (
          <Controller
            control={control}
            name="searchable"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>البحث متاح بـ</FieldLabel>
                <FieldDescription>
                  حدد الأعمدة التي يمكن للمحصلين البحث بها.
                </FieldDescription>
                <div className="grid gap-2 sm:grid-cols-2">
                  {columns.map((c) => (
                    <label
                      key={c.key}
                      className="flex items-center gap-2 rounded-md border p-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        className="size-4 accent-primary"
                        checked={field.value.includes(c.key)}
                        onChange={(e) =>
                          field.onChange(
                            e.target.checked
                              ? [...field.value, c.key]
                              : field.value.filter((k) => k !== c.key),
                          )
                        }
                      />
                      {c.label}
                    </label>
                  ))}
                </div>
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        )}

        <Field orientation="horizontal" className="justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "جاري رفع الملف..." : "إضافة المحفظة"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}