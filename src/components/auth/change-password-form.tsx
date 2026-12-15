"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, KeyRound, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormPassword } from "@/components/form-fields";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import {
  changePasswordSchema,
  type ChangePasswordInput,
} from "@/lib/validations/user";
import { changePasswordAction } from "@/actions/users-actions";

type Props = {
  redirectTo?: string;
};

export function ChangePasswordForm({ redirectTo = "/" }: Props) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onTouched",
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const { control } = form;
  const { isSubmitting } = form.formState;

  async function onSubmit(values: ChangePasswordInput) {
    setFormError(null);

    const result = await changePasswordAction(values);

    if (result.ok) {
      toast.success("تم تغيير كلمة المرور بنجاح");
      router.replace(redirectTo);
      router.refresh();
      return;
    }

    for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
      form.setError(field as keyof ChangePasswordInput, { message });
    }
    setFormError(result.message);

    // Wrong current password: clear it and put the cursor back in it
    if (result.fieldErrors?.currentPassword) {
      form.resetField("currentPassword");
      form.setFocus("currentPassword");
    }
  }

  return (
    <form
      id="change-password-form"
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
        <FormPassword
          control={control}
          name="currentPassword"
          label="كلمة المرور الحالية"
          dir="ltr"
          autoComplete="current-password"
          autoFocus
        />

        <FormPassword
          control={control}
          name="newPassword"
          label="كلمة المرور الجديدة"
          dir="ltr"
          autoComplete="new-password"
        />

        <FormPassword
          control={control}
          name="confirmPassword"
          label="تأكيد كلمة المرور الجديدة"
          dir="ltr"
          autoComplete="new-password"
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
            جاري تغيير كلمة المرور...
          </>
        ) : (
          <>
            <KeyRound />
            تغيير كلمة المرور
          </>
        )}
      </Button>
    </form>
  );
}