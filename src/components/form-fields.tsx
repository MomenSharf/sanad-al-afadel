"use client";

import * as React from "react";
import {
  Controller,
  type Control,
  type FieldError as RHFFieldError,
  type FieldValues,
  type Path,
} from "react-hook-form";
import type { LucideIcon } from "lucide-react";
import { Eye, EyeOff, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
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
import { Textarea } from "@/components/ui/textarea";

/* -------------------------------------------------------------------------- */
/*  Shared types & helpers                                                    */
/* -------------------------------------------------------------------------- */

/**
 * T    = form input values (useForm's 1st generic)
 * TOut = transformed values (useForm's 3rd generic, e.g. after a Zod transform)
 *
 * Accepting both lets `useForm<Input, unknown, Output>()` controls be passed
 * straight in without type errors.
 */
type BaseFieldProps<T extends FieldValues, TOut = T> = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<T, any, TOut>;
  name: Path<T>;
  label: string;
  description?: string;
  /** Lucide icon shown at the start of the field (right side in RTL). */
  icon?: LucideIcon;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

type ShellProps = {
  id: string;
  label: string;
  description?: string;
  required?: boolean;
  invalid: boolean;
  error?: RHFFieldError;
  className?: string;
  children: React.ReactNode;
};

/** Label + control + description/error. Most fields render inside this. */
function FieldShell({
  id,
  label,
  description,
  required,
  invalid,
  error,
  className,
  children,
}: ShellProps) {
  return (
    <Field data-invalid={invalid} className={className}>
      <FieldLabel htmlFor={id}>
        {label}
        {required && (
          <span aria-hidden className="text-destructive">
            *
          </span>
        )}
      </FieldLabel>
      {children}
      {description && !invalid && (
        <FieldDescription>{description}</FieldDescription>
      )}
      {invalid && <FieldError errors={[error]} />}
    </Field>
  );
}

/** Icon pinned to the logical start edge, so it flips automatically in RTL. */
function IconSlot({
  icon: Icon,
  multiline,
}: {
  icon?: LucideIcon;
  multiline?: boolean;
}) {
  if (!Icon) return null;
  return (
    <Icon
      aria-hidden
      className={cn(
        "text-muted-foreground pointer-events-none absolute start-3 size-4",
        multiline ? "top-3" : "top-1/2 -translate-y-1/2",
      )}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  FormInput                                                                 */
/* -------------------------------------------------------------------------- */

type FormInputProps<T extends FieldValues, TOut = T> = BaseFieldProps<
  T,
  TOut
> &
  Omit<
    React.ComponentProps<"input">,
    "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "ref"
  >;

export function FormInput<T extends FieldValues, TOut = T>({
  control,
  name,
  label,
  description,
  icon,
  required,
  className,
  autoComplete = "off",
  ...inputProps
}: FormInputProps<T, TOut>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FieldShell
          id={field.name}
          label={label}
          description={description}
          required={required}
          invalid={fieldState.invalid}
          error={fieldState.error}
          className={className}
        >
          <div className="relative">
            <IconSlot icon={icon} />
            <Input
              {...inputProps}
              {...field}
              value={field.value ?? ""}
              id={field.name}
              autoComplete={autoComplete}
              aria-invalid={fieldState.invalid}
              className={cn(icon && "ps-10")}
            />
          </div>
        </FieldShell>
      )}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  FormPassword                                                              */
/* -------------------------------------------------------------------------- */

type FormPasswordProps<T extends FieldValues, TOut = T> = BaseFieldProps<
  T,
  TOut
> &
  Omit<
    React.ComponentProps<"input">,
    "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "ref" | "type"
  >;

export function FormPassword<T extends FieldValues, TOut = T>({
  control,
  name,
  label,
  description,
  icon,
  required,
  disabled,
  className,
  dir,
  autoComplete = "new-password",
  ...inputProps
}: FormPasswordProps<T, TOut>) {
  const [visible, setVisible] = React.useState(false);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FieldShell
          id={field.name}
          label={label}
          description={description}
          required={required}
          invalid={fieldState.invalid}
          error={fieldState.error}
          className={className}
        >
          {/* dir is also set on the wrapper so start/end icon positions follow the input's direction */}
          <div className="relative" dir={dir}>
            <IconSlot icon={icon} />
            <Input
              {...inputProps}
              {...field}
              value={field.value ?? ""}
              id={field.name}
              type={visible ? "text" : "password"}
              dir={dir}
              disabled={disabled}
              autoComplete={autoComplete}
              aria-invalid={fieldState.invalid}
              className={cn("pe-10", icon && "ps-10")}
            />
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              disabled={disabled}
              aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
              aria-pressed={visible}
              className="text-muted-foreground hover:text-foreground absolute end-2 top-1/2 -translate-y-1/2 rounded-sm p-1 transition-colors disabled:pointer-events-none disabled:opacity-50"
            >
              {visible ? (
                <EyeOff aria-hidden className="size-4" />
              ) : (
                <Eye aria-hidden className="size-4" />
              )}
            </button>
          </div>
        </FieldShell>
      )}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  FormTextarea                                                              */
/* -------------------------------------------------------------------------- */

type FormTextareaProps<T extends FieldValues, TOut = T> = BaseFieldProps<
  T,
  TOut
> &
  Omit<
    React.ComponentProps<"textarea">,
    "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "ref"
  >;

export function FormTextarea<T extends FieldValues, TOut = T>({
  control,
  name,
  label,
  description,
  icon,
  required,
  className,
  rows = 4,
  maxLength,
  ...textareaProps
}: FormTextareaProps<T, TOut>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const length = String(field.value ?? "").length;
        return (
          <FieldShell
            id={field.name}
            label={label}
            description={description}
            required={required}
            invalid={fieldState.invalid}
            error={fieldState.error}
            className={className}
          >
            <div className="relative">
              <IconSlot icon={icon} multiline />
              <Textarea
                {...textareaProps}
                {...field}
                value={field.value ?? ""}
                id={field.name}
                rows={rows}
                maxLength={maxLength}
                aria-invalid={fieldState.invalid}
                className={cn("resize-none", icon && "ps-10")}
              />
            </div>
            {maxLength && (
              <span className="text-muted-foreground text-xs tabular-nums">
                {length}/{maxLength}
              </span>
            )}
          </FieldShell>
        );
      }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  FormSelect                                                                */
/* -------------------------------------------------------------------------- */

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type FormSelectProps<T extends FieldValues, TOut = T> = BaseFieldProps<
  T,
  TOut
> & {
  options: SelectOption[];
  placeholder?: string;
  dir?: "rtl" | "ltr";
};

export function FormSelect<T extends FieldValues, TOut = T>({
  control,
  name,
  label,
  description,
  icon,
  required,
  disabled,
  className,
  options,
  placeholder = "اختر...",
  dir = "rtl",
}: FormSelectProps<T, TOut>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FieldShell
          id={field.name}
          label={label}
          description={description}
          required={required}
          invalid={fieldState.invalid}
          error={fieldState.error}
          className={className}
        >
          <div className="relative">
            <IconSlot icon={icon} />
            <Select
              dir={dir}
              name={field.name}
              value={field.value ?? ""}
              onValueChange={field.onChange}
              disabled={disabled}
            >
              <SelectTrigger
                id={field.name}
                ref={field.ref}
                onBlur={field.onBlur}
                aria-invalid={fieldState.invalid}
                className={cn("w-full", icon && "ps-10")}
              >
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
              <SelectContent dir={dir}>
                {options.map((o) => (
                  <SelectItem
                    key={o.value}
                    value={o.value}
                    disabled={o.disabled}
                  >
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </FieldShell>
      )}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  FormTagsInput                                                             */
/* -------------------------------------------------------------------------- */

type FormTagsInputProps<T extends FieldValues, TOut = T> = BaseFieldProps<
  T,
  TOut
> & {
  placeholder?: string;
  maxTags?: number;
};

// Enter, English comma, or Arabic comma commits the current text as a tag.
const TAG_DELIMITERS = ["Enter", ",", "،"];

export function FormTagsInput<T extends FieldValues, TOut = T>({
  control,
  name,
  label,
  description,
  icon: Icon,
  required,
  disabled,
  className,
  placeholder = "اكتب ثم اضغط Enter",
  maxTags,
}: FormTagsInputProps<T, TOut>) {
  const [draft, setDraft] = React.useState("");

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const tags: string[] = Array.isArray(field.value) ? field.value : [];
        const limitReached = maxTags !== undefined && tags.length >= maxTags;

        const commit = (raw: string) => {
          const tag = raw.trim().replace(/[,،]+$/, "").trim();
          if (!tag || limitReached || tags.includes(tag)) {
            setDraft("");
            return;
          }
          field.onChange([...tags, tag]);
          setDraft("");
        };

        const remove = (tag: string) =>
          field.onChange(tags.filter((t) => t !== tag));

        return (
          <FieldShell
            id={field.name}
            label={label}
            description={description}
            required={required}
            invalid={fieldState.invalid}
            error={fieldState.error}
            className={className}
          >
            <div
              data-invalid={fieldState.invalid || undefined}
              className={cn(
                "border-input bg-background flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-md border px-3 py-1.5 shadow-xs transition-[color,box-shadow]",
                "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]",
                "data-[invalid]:border-destructive data-[invalid]:ring-destructive/20",
                disabled && "pointer-events-none opacity-50",
                Icon && "relative ps-10",
              )}
            >
              {Icon && (
                <Icon
                  aria-hidden
                  className="text-muted-foreground pointer-events-none absolute start-3 top-2.5 size-4"
                />
              )}

              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="gap-1 pe-1">
                  {tag}
                  <button
                    type="button"
                    onClick={() => remove(tag)}
                    aria-label={`إزالة ${tag}`}
                    className="hover:bg-muted-foreground/20 rounded-sm p-0.5"
                  >
                    <X className="size-3" />
                  </button>
                </Badge>
              ))}

              <input
                ref={field.ref}
                id={field.name}
                value={draft}
                disabled={disabled || limitReached}
                aria-invalid={fieldState.invalid}
                placeholder={tags.length === 0 ? placeholder : undefined}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing) return; // IME safety
                  if (TAG_DELIMITERS.includes(e.key)) {
                    e.preventDefault(); // don't submit the form on Enter
                    commit(draft);
                  } else if (e.key === "Backspace" && !draft && tags.length) {
                    remove(tags[tags.length - 1]);
                  }
                }}
                onBlur={() => {
                  commit(draft);
                  field.onBlur();
                }}
                className="placeholder:text-muted-foreground min-w-24 flex-1 bg-transparent text-sm outline-none"
              />
            </div>
            {maxTags !== undefined && (
              <span className="text-muted-foreground text-xs tabular-nums">
                {tags.length}/{maxTags}
              </span>
            )}
          </FieldShell>
        );
      }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  FormSwitch                                                                */
/* -------------------------------------------------------------------------- */

type FormSwitchProps<T extends FieldValues, TOut = T> = BaseFieldProps<T, TOut>;

export function FormSwitch<T extends FieldValues, TOut = T>({
  control,
  name,
  label,
  description,
  icon: Icon,
  required,
  disabled,
  className,
}: FormSwitchProps<T, TOut>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field
          orientation="horizontal"
          data-invalid={fieldState.invalid}
          className={className}
        >
          <FieldContent>
            <FieldLabel htmlFor={field.name}>
              {Icon && (
                <Icon aria-hidden className="text-muted-foreground size-4" />
              )}
              {label}
              {required && (
                <span aria-hidden className="text-destructive">
                  *
                </span>
              )}
            </FieldLabel>
            {description && <FieldDescription>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </FieldContent>
          <Switch
            id={field.name}
            name={field.name}
            ref={field.ref}
            checked={!!field.value}
            onCheckedChange={field.onChange}
            onBlur={field.onBlur}
            disabled={disabled}
            aria-invalid={fieldState.invalid}
          />
        </Field>
      )}
    />
  );
}