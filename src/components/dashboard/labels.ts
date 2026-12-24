const entityLabels: Record<string, string> = {
  user: "مستخدم",
  team: "فريق",
  project: "مشروع",
  session: "جلسة",
  importjob: "عملية استيراد",
  portfolio: "محفظة",
  suggestion: "اقتراح",
};

const actionLabels: Record<string, string> = {
  create: "إنشاء",
  update: "تعديل",
  delete: "حذف",
  activate: "تفعيل",
  deactivate: "إيقاف",
  login: "تسجيل الدخول",
  logout: "تسجيل الخروج",
  import: "استيراد",
  export: "تصدير",
  resetpassword: "إعادة تعيين كلمة المرور",
  changepassword: "تغيير كلمة المرور",
};

// "IMPORT_JOB", "ImportJob" and "import-job" all become "importjob"
const normalize = (value: string) => value.toLowerCase().replace(/[^a-z]/g, "");

export function getEntityLabel(entityType: string) {
  return entityLabels[normalize(entityType)] ?? entityType;
}

export function getActionLabel(action: string) {
  // Full match first, e.g. "RESET_PASSWORD"
  const exact = actionLabels[normalize(action)];
  if (exact) return exact;

  // Then each part, e.g. "user.create" or "CREATE_USER"
  const part = action
    .toLowerCase()
    .split(/[._:\-\s]+/)
    .find((p) => p in actionLabels);

  return part ? actionLabels[part] : action;
}