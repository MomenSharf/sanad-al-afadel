import { SuggestionCategory, SuggestionStatus } from "@/generated/prisma/enums";
import { CheckCircle2, Clock, Rocket, XCircle, type LucideIcon } from "lucide-react";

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

export const statusStyles: Record<
  SuggestionStatus,
  { icon: LucideIcon; badge: string; accent: string }
> = {
  UNDER_REVIEW: {
    icon: Clock,
    badge: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    accent: "border-s-amber-500",
  },
  APPROVED: {
    icon: CheckCircle2,
    badge: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
    accent: "border-s-sky-500",
  },
  IMPLEMENTED: {
    icon: Rocket,
    badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    accent: "border-s-emerald-500",
  },
  REJECTED: {
    icon: XCircle,
    badge: "bg-red-500/10 text-red-700 dark:text-red-400",
    accent: "border-s-red-500",
  },
};