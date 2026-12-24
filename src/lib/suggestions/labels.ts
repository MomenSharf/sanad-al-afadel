import { SuggestionCategory, SuggestionStatus } from "@/generated/prisma/enums";


export const categoryLabels: Record<SuggestionCategory, string> = {
  OPERATIONS: "تحسين العمليات",
  SYSTEM: "تطوير النظام",
  WORKPLACE: "بيئة العمل",
  TRAINING: "التدريب",
  OTHER: "أخرى",
};

export const statusLabels: Record<SuggestionStatus, string> = {
  UNDER_REVIEW: "قيد المراجعة",
  APPROVED: "مقبول",
  IMPLEMENTED: "تم تنفيذه",
  REJECTED: "مرفوض",
};