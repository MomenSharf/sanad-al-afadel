"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Briefcase,
  Hash,
  Mail,
  Phone,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";

import { createUserAction, updateUserAction } from "@/actions/users-actions";
import {
  FormInput,
  FormPassword,
  FormSelect,
  FormSwitch,
} from "@/components/form-fields";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldSeparator } from "@/components/ui/field";
import { ROLE_LABELS, ROLES } from "@/lib/constants/roles";
import {
  createUserSchema,
  updateUserSchema,
  type CreateUserData,
  type CreateUserInput,
} from "@/lib/validations/user";
import { useRouter } from "next/navigation";

const ROLE_OPTIONS = ROLES.map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}));

/** Shape of an existing user passed in edit mode. */
type UserToEdit = {
  id: string;
  name: string;
  email: string;
  role: CreateUserInput["role"];
  employeeCode?: string | null;
  phone?: string | null;
  jobTitle?: string | null;
  teamId?: string | null;
  isActive: boolean;
};

type Props = {
  teams: { id: string; name: string }[];
  /** Pass a user to switch the form into edit mode. Omit it to create. */
  user?: UserToEdit;
};

const CREATE_DEFAULTS: CreateUserInput = {
  name: "",
  email: "",
  password: "",
  role: "COLLECTOR", // least privilege
  employeeCode: "",
  phone: "",
  jobTitle: "",
  teamId: "",
  isActive: true,
};

function getDefaults(user?: UserToEdit): CreateUserInput {
  if (!user) return CREATE_DEFAULTS;

  return {
    name: user.name,
    email: user.email,
    password: "", // empty on edit = keep the current password
    role: user.role,
    employeeCode: user.employeeCode ?? "",
    phone: user.phone ?? "",
    jobTitle: user.jobTitle ?? "",
    teamId: user.teamId ?? "",
    isActive: user.isActive,
  };
}

export function UserForm({ teams, user }: Props) {
  const isEdit = !!user;

  const router = useRouter()

  const form = useForm<CreateUserInput, unknown, CreateUserData>({
    resolver: zodResolver(
      isEdit ? updateUserSchema : createUserSchema,
    ) as Resolver<CreateUserInput, unknown, CreateUserData>,
    mode: "onTouched",
    defaultValues: getDefaults(user),
  });

  const { control } = form;
  const { isSubmitting } = form.formState;

  const teamOptions = teams.map((team) => ({
    value: team.id,
    label: team.name,
  }));

  async function onSubmit(values: CreateUserData) {
    const result = user
      ? await updateUserAction({
          ...values,
          id: user.id,
          // don't send an empty password, so the current one is kept
          password: values.password || undefined,
        })
      : await createUserAction(values);

    if (!result.ok) {
      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        form.setError(field as keyof CreateUserInput, { message });
      }
      toast.error(result.message);
      return;
    }

    toast.success(
      isEdit ? "تم تحديث المستخدم بنجاح" : "تم إنشاء المستخدم بنجاح",
    );

    // create: clear the form. edit: keep the saved values as the new baseline.
    form.reset(isEdit ? getDefaults({ ...user, ...values }) : CREATE_DEFAULTS);
    
    router.push('/admin/users')
  }

  return (
    <form
      id={isEdit ? "edit-user-form" : "create-user-form"}
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <FieldGroup>
        {/* Name + Email */}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput
            control={control}
            name="name"
            label="الاسم الكامل"
            placeholder="أحمد علي"
            icon={User}
          />
          <FormInput
            control={control}
            name="email"
            label="البريد الإلكتروني"
            type="email"
            placeholder="name@company.com"
            icon={Mail}
            dir="ltr"
          />
        </div>

        {/* Password */}
        <FormPassword
          control={control}
          name="password"
          label={isEdit ? "كلمة مرور جديدة (اختياري)" : "كلمة المرور المؤقتة"}
          dir="ltr"
          description={
            isEdit
              ? "اتركها فارغة للإبقاء على كلمة المرور الحالية."
              : "يجب أن تتكون من 8 أحرف على الأقل، وأن تحتوي على حرف ورقم."
          }
        />

        {/* Role + Team */}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormSelect
            control={control}
            name="role"
            label="الصلاحية"
            placeholder="اختر صلاحية المستخدم"
            icon={ShieldCheck}
            options={ROLE_OPTIONS}
          />
          <FormSelect
            control={control}
            name="teamId"
            label="الفريق"
            placeholder="اختر الفريق"
            icon={Users}
            options={teamOptions}
          />
        </div>

        {/* Job info */}
        <div className="grid gap-4 sm:grid-cols-3">
          <FormInput
            control={control}
            name="employeeCode"
            label="الرقم الوظيفي"
            placeholder="EMP-1042"
            icon={Hash}
            dir="ltr"
          />
          <FormInput
            control={control}
            name="phone"
            label="رقم الهاتف"
            type="tel"
            placeholder="+20 100 000 0000"
            icon={Phone}
            dir="ltr"
          />
          <FormInput
            control={control}
            name="jobTitle"
            label="المسمى الوظيفي"
            placeholder="مثال: محصل"
            icon={Briefcase}
          />
        </div>

        <FieldSeparator />

        {/* Account settings */}
        <FormSwitch
          control={control}
          name="isActive"
          label="حساب نشط"
          description="عند تعطيل الحساب، لن يتمكن المستخدم من تسجيل الدخول."
        />

        {/* Actions */}
        <Field orientation="horizontal" className="justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => form.reset()}
            disabled={isSubmitting}
          >
            إعادة تعيين
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? isEdit
                ? "جاري حفظ التعديلات..."
                : "جاري إنشاء المستخدم..."
              : isEdit
                ? "حفظ التعديلات"
                : "إنشاء المستخدم"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
