import { z } from "zod";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export const createPortfolioSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "اسم المحفظة مطلوب")
    .max(100, "الاسم طويل جدًا"),
  description: z.string().trim().max(500, "الوصف طويل جدًا").optional(),
  file: z
    .instanceof(File, { message: "اختر ملف Excel" })
    .refine((f) => /\.(xlsx|xls)$/i.test(f.name), "الملف يجب أن يكون Excel")
    .refine((f) => f.size <= MAX_FILE_SIZE, "حجم الملف أكبر من 10 ميجابايت"),
  searchable: z.array(z.string()).min(1, "اختر عمودًا واحدًا على الأقل"),
});

// Files are sent to the server action as FormData
export const createPortfolioFormDataSchema = z
  .instanceof(FormData)
  .transform(
    (fd) =>
      ({
        ...Object.fromEntries(fd),
        searchable: fd.getAll("searchable"), // always an array
      }) as unknown as z.input<typeof createPortfolioSchema>,
  )
  .pipe(createPortfolioSchema);

export const updatePortfolioSchema = createPortfolioSchema
  .pick({ name: true, description: true })
  .extend({ id: z.string().min(1) });

export const deletePortfolioSchema = z.object({ id: z.string().min(1) });

export type CreatePortfolioInput = z.input<typeof createPortfolioSchema>;
export type CreatePortfolioData = z.output<typeof createPortfolioSchema>;
export type UpdatePortfolioInput = z.input<typeof updatePortfolioSchema>;
export type UpdatePortfolioData = z.output<typeof updatePortfolioSchema>;