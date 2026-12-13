"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Briefcase,
  Hash,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { createUserAction } from "@/actions/users-actions";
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
  type CreateUserData,
  type CreateUserInput,
} from "@/lib/validations/user";

const ROLE_OPTIONS = ROLES.map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}));

type Props = {
  teams: { id: string; name: string }[];
  onSuccess?: () => void;
};

export function CreateUserForm({ teams, onSuccess }: Props) {
  const form = useForm<CreateUserInput, unknown, CreateUserData>({
    resolver: zodResolver(createUserSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "COLLECTOR", // least privilege
      employeeCode: "",
      phone: "",
      jobTitle: "",
      teamId: "",
      isActive: true,
      mustChangePassword: true,
    },
  });

  const { control } = form;
  const { isSubmitting } = form.formState;

  const teamOptions = teams.map((team) => ({
    value: team.id,
    label: team.name,
  }));

  async function onSubmit(values: CreateUserData) {
    const result = await createUserAction(values);

    if (!result.ok) {
      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        form.setError(field as keyof CreateUserInput, { message });
      }
      toast.error(result.message);
      return;
    }

    toast.success("تم إنشاء المستخدم بنجاح");
    form.reset();
    onSuccess?.();
  }

  return (
    <form
      id="create-user-form"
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
          control={form.control}
          name="password"
          label="كلمة المرور المؤقتة"
          dir="ltr"
          description="يجب أن تتكون من 8 أحرف على الأقل، وأن تحتوي على حرف ورقم."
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

        {/* البيانات الوظيفية */}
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

        {/* إعدادات الحساب */}
        <FormSwitch
          control={control}
          name="isActive"
          label="حساب نشط"
          description="عند تعطيل الحساب، لن يتمكن المستخدم من تسجيل الدخول."
        />
        <FormSwitch
          control={control}
          name="mustChangePassword"
          label="إلزام المستخدم بتغيير كلمة المرور"
          description="سيُطلب من المستخدم تعيين كلمة مرور جديدة عند تسجيل الدخول لأول مرة."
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
            {isSubmitting ? "جاري إنشاء المستخدم..." : "إنشاء المستخدم"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
