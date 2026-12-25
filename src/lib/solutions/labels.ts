import { CircleCheck, CircleX, Clock, FilePen } from "lucide-react";

import { SolutionStatus } from "@/generated/prisma/enums";

export const statusLabels: Record<SolutionStatus, string> = {
  DRAFT: "مسودة",
  PENDING: "قيد المراجعة",
  APPROVED: "معتمد",
  REJECTED: "مرفوض",
};

export const statusStyles = {
  DRAFT: { icon: FilePen, variant: "outline" },
  PENDING: { icon: Clock, variant: "secondary" },
  APPROVED: { icon: CircleCheck, variant: "default" },
  REJECTED: { icon: CircleX, variant: "destructive" },
} as const;