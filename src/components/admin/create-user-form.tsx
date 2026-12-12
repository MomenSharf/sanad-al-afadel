"use client";

import { useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { createUserAction } from "@/actions/users";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ROLE_LABELS, ROLES } from "@/lib/constants/roles";
import {
  createUserSchema,
  type CreateUserData,
  type CreateUserInput,
} from "@/lib/validations/user";

const NO_TEAM = "none"; // Select items can't have an empty-string value

type Props = {
  teams: { id: string; name: string }[];
  onSuccess?: () => void;
};

export function CreateUserForm({ teams, onSuccess }: Props) {
  const [isPending, startTransition] = useTransition();

  // useForm<Input, Context, Output>: the form holds raw strings,
  // the submit handler receives the validated + transformed data.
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

  function onSubmit(values: CreateUserData) {
    startTransition(async () => {
      const result = await createUserAction(values);

      if (result.ok) {
        toast.success("User created");
        form.reset();
        onSuccess?.();
        return;
      }

      // Map server-side field errors (e.g. duplicate email) back onto the form
      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          form.setError(field as keyof CreateUserInput, { message });
        }
      }
      toast.error(result.message ?? "Could not create user");
    });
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
          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>الاسم الكامل</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder="أحمد علي"
                  autoComplete="off"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>البريد الإلكتروني</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type="email"
                  aria-invalid={fieldState.invalid}
                  placeholder="name@company.com"
                  autoComplete="off"
                  dir="ltr"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>
        {/* Password */}
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>كلمة المرور المؤقتة</FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="password"
                aria-invalid={fieldState.invalid}
                autoComplete="new-password"
                dir="ltr"
              />
              <FieldDescription>
                يجب أن تتكون من 8 أحرف على الأقل، وأن تحتوي على حرف ورقم.
              </FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Role + Team */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            name="role"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>الصلاحية</FieldLabel>
                <Select
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    className="w-full"
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder="اختر صلاحية المستخدم" />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((role) => (
                      <SelectItem key={role} value={role}>
                        {ROLE_LABELS[role]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="teamId"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  الفريق{" "}
                  <span className="text-muted-foreground font-normal">
                    (اختياري)
                  </span>
                </FieldLabel>
                <Select
                  name={field.name}
                  value={field.value || NO_TEAM}
                  onValueChange={(value) =>
                    field.onChange(value === NO_TEAM ? "" : value)
                  }
                >
                  <SelectTrigger
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    className="w-full"
                    onBlur={field.onBlur}
                  >
                    <SelectValue placeholder="اختر الفريق" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_TEAM}>بدون فريق</SelectItem>
                    {teams.map((team) => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>

        {/* البيانات الوظيفية */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Controller
            name="employeeCode"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>الرقم الوظيفي</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder="EMP-1042"
                  autoComplete="off"
                  dir="ltr"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="phone"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>رقم الهاتف</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type="tel"
                  dir="ltr"
                  aria-invalid={fieldState.invalid}
                  placeholder="+20 100 000 0000"
                  autoComplete="off"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="jobTitle"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>المسمى الوظيفي</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder="مثال: محصل"
                  autoComplete="off"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>

        <FieldSeparator />

        {/* إعدادات الحساب */}
        <Controller
          name="isActive"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field orientation="horizontal" data-invalid={fieldState.invalid}>
              <FieldContent>
                <FieldLabel htmlFor={field.name}>حساب نشط</FieldLabel>
                <FieldDescription>
                  عند تعطيل الحساب، لن يتمكن المستخدم من تسجيل الدخول.
                </FieldDescription>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </FieldContent>
              <Switch
                id={field.name}
                name={field.name}
                checked={field.value}
                onCheckedChange={field.onChange}
                aria-invalid={fieldState.invalid}
              />
            </Field>
          )}
        />

        <Controller
          name="mustChangePassword"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field orientation="horizontal" data-invalid={fieldState.invalid}>
              <FieldContent>
                <FieldLabel htmlFor={field.name}>
                  إلزام المستخدم بتغيير كلمة المرور
                </FieldLabel>
                <FieldDescription>
                  سيُطلب من المستخدم تعيين كلمة مرور جديدة عند تسجيل الدخول لأول
                  مرة.
                </FieldDescription>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </FieldContent>
              <Switch
                id={field.name}
                name={field.name}
                checked={field.value}
                onCheckedChange={field.onChange}
                aria-invalid={fieldState.invalid}
              />
            </Field>
          )}
        />

        {/* Actions */}
        <Field orientation="horizontal" className="justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => form.reset()}
            disabled={isPending}
          >
            إعادة تعيين
          </Button>

          <Button type="submit" form="create-user-form" disabled={isPending}>
            {isPending ? "جاري إنشاء المستخدم..." : "إنشاء المستخدم"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
