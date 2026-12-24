// src/components/login-form.tsx
"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, LogIn, Mail } from "lucide-react";
import { useForm } from "react-hook-form";

import { loginAction } from "@/actions/login-action";
import { FormInput, FormPassword } from "@/components/form-fields";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import {
  loginSchema,
  type LoginData,
  type LoginInput,
} from "@/lib/validations/auth-validation";

type Props = {
  redirectTo?: string;
};

export function LoginForm({ redirectTo }: Props) {
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<LoginInput, unknown, LoginData>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: {
      email: process.env.NEXT_PUBLIC_DEV_EMAIL ?? "",
      password: process.env.NEXT_PUBLIC_DEV_PASSWORD ?? "",
    },
  });

  const { control } = form;
  const { isSubmitting } = form.formState;

  async function onSubmit(values: LoginData) {
    setFormError(null);

    // On success the action redirects, so we only get a result on failure.
    const result = await loginAction(values, redirectTo);

    for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
      form.setError(field as keyof LoginInput, { message });
    }
    setFormError(result.message);

    // Wrong credentials: clear the password and put the cursor back in it
    form.resetField("password");
    form.setFocus("password");
  }

  return (
    <form
      id="login-form"
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="space-y-6"
    >
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p className="leading-relaxed">{formError}</p>
        </div>
      )}

      <FieldGroup>
        <FormInput
          control={control}
          name="email"
          label="البريد الإلكتروني"
          type="email"
          placeholder="name@company.com"
          icon={Mail}
          dir="ltr"
          autoComplete="username"
          autoFocus
        />

        <FormPassword
          control={control}
          name="password"
          label="كلمة المرور"
          dir="ltr"
          autoComplete="current-password"
        />
      </FieldGroup>

      <Button
        type="submit"
        size="lg"
        className="h-11 w-full text-base"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="animate-spin" />
            جاري تسجيل الدخول...
          </>
        ) : (
          <>
            <LogIn />
            تسجيل الدخول
          </>
        )}
      </Button>
    </form>
  );
}
