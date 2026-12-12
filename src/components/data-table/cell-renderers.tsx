"use client"

import * as React from "react"
import Link from "next/link"
import { Check, ExternalLink, ImageOff, X } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { BadgeOption, BadgeTone, CellField, CellTypeSpec } from "./types"

export const toneClasses: Record<BadgeTone, string> = {
  neutral: "border-transparent bg-muted text-muted-foreground",
  success:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  warning:
    "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  danger: "border-red-500/20 bg-red-500/10 text-red-700 dark:text-red-400",
  info: "border-sky-500/20 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  purple:
    "border-violet-500/20 bg-violet-500/10 text-violet-700 dark:text-violet-400",
}

/* -------------------------------------------------------------------------- */
/*  Value helpers                                                              */
/* -------------------------------------------------------------------------- */

export function getCellValue<T>(
  row: T,
  col: { key?: string; accessor?: (row: T) => unknown }
): unknown {
  if (col.accessor) return col.accessor(row)
  if (!col.key) return undefined
  return col.key.split(".").reduce<unknown>((acc, part) => {
    if (acc === null || acc === undefined) return undefined
    return (acc as Record<string, unknown>)[part]
  }, row)
}

const isEmpty = (v: unknown) =>
  v === null ||
  v === undefined ||
  v === "" ||
  (Array.isArray(v) && v.length === 0)

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return parts
    .slice(0, 2)
    .map((p) => Array.from(p)[0])
    .join("")
    .toUpperCase()
}

/* -------------------------------------------------------------------------- */
/*  Small cells                                                                */
/* -------------------------------------------------------------------------- */

function Empty({ text = "—" }: { text?: string }) {
  return <span className="text-muted-foreground">{text}</span>
}

function StatusBadge({
  value,
  options,
}: {
  value: unknown
  options?: Record<string, BadgeOption>
}) {
  const key = String(value)
  const option: BadgeOption = options?.[key] ?? { label: key, tone: "neutral" }
  const Icon = option.icon
  return (
    <Badge
      variant="outline"
      className={cn("gap-1 font-medium", toneClasses[option.tone ?? "neutral"])}
    >
      {Icon && <Icon className="size-3" />}
      {option.label}
    </Badge>
  )
}

function ImageCell({
  src,
  alt,
  size = 40,
  shape = "rounded",
}: {
  src: string
  alt: string
  size?: number
  shape?: "square" | "rounded" | "circle"
}) {
  const [failed, setFailed] = React.useState(false)
  const radius =
    shape === "circle" ? "rounded-full" : shape === "square" ? "" : "rounded-md"

  if (failed) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-muted text-muted-foreground",
          radius
        )}
        style={{ width: size, height: size }}
      >
        <ImageOff className="size-4" />
      </div>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("border object-cover", radius)}
      style={{ width: size, height: size }}
    />
  )
}

/* -------------------------------------------------------------------------- */
/*  Main renderer                                                              */
/* -------------------------------------------------------------------------- */

export interface RenderContext {
  locale: string
  timeZone: string
  yes: string
  no: string
}

const defaultContext: RenderContext = {
  locale: "ar-EG",
  timeZone: "Africa/Cairo",
  yes: "نعم",
  no: "لا",
}

function isFieldEmpty<T>(f: CellField<T>, row: T): boolean {
  if (f.type === "custom") return false
  if (f.type === "avatar") return !f.name(row)
  if (f.type === "group") return f.fields.every((x) => isFieldEmpty(x, row))
  return isEmpty(getCellValue(row, f))
}

export function renderCell<T>(
  col: CellField<T>,
  row: T,
  label = "",
  ctx: RenderContext = defaultContext
): React.ReactNode {
  const value = getCellValue(row, col)

  if (col.type === "custom") return col.cell(row, value)

  if (col.type === "group") {
    const stack = col.layout === "stack"
    const parts = col.fields.filter(
      (f) => !(f.hideIfEmpty !== false && isFieldEmpty(f, row))
    )
    if (parts.length === 0) return <Empty text={col.emptyText} />
    const items = col.items ?? (stack ? "start" : "center")
    return (
      <div
        className={cn(
          "flex min-w-0",
          stack ? "flex-col" : "flex-row",
          items === "start" && "items-start",
          items === "center" && "items-center",
          items === "end" && "items-end"
        )}
        style={{ gap: col.gap ?? (stack ? 2 : 12) }}
      >
        {parts.map((f, i) => (
          <div key={f.key ?? i} className={cn("min-w-0", f.className)}>
            {renderCell(f, row, label, ctx)}
          </div>
        ))}
      </div>
    )
  }

  if (col.type === "avatar") {
    const name = col.name(row)
    if (!name) return <Empty text={col.emptyText} />
    const subtitle = col.subtitle?.(row)
    const image = col.image?.(row)
    return (
      <div className="flex items-center gap-3">
        <Avatar className="size-8">
          {image ? <AvatarImage src={image} alt={name} /> : null}
          <AvatarFallback className="text-xs">{initials(name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <div className="truncate font-medium">{name}</div>
          {subtitle ? (
            <div className="truncate text-xs text-muted-foreground">
              {subtitle}
            </div>
          ) : null}
        </div>
      </div>
    )
  }

  if (col.type === "image") {
    if (isEmpty(value)) return <Empty text={col.emptyText} />
    return (
      <ImageCell
        src={String(value)}
        alt={col.alt?.(row) ?? label}
        size={col.size}
        shape={col.shape}
      />
    )
  }

  if (isEmpty(value)) return <Empty text={col.emptyText} />

  switch (col.type) {
    case undefined:
    case "text": {
      const subtitle = col.subtitle?.(row)
      return (
        <div className="min-w-0" style={{ maxWidth: col.maxWidth }}>
          <div className={cn("truncate", subtitle && "font-medium")}>
            {String(value)}
          </div>
          {subtitle ? (
            <div className="truncate text-xs text-muted-foreground">
              {subtitle}
            </div>
          ) : null}
        </div>
      )
    }

    case "number": {
      const n = Number(value)
      if (Number.isNaN(n)) return String(value)
      return (
        <span className="tabular-nums">
          {new Intl.NumberFormat(col.locale ?? ctx.locale, col.format).format(n)}
        </span>
      )
    }

    case "currency": {
      const n = Number(value)
      if (Number.isNaN(n)) return String(value)
      return (
        <span className="font-medium tabular-nums">
          {new Intl.NumberFormat(col.locale ?? ctx.locale, {
            style: "currency",
            currency: col.currency,
          }).format(n)}
        </span>
      )
    }

    case "date": {
      const d = new Date(value as string | number | Date)
      if (Number.isNaN(d.getTime())) return String(value)
      const format: Intl.DateTimeFormatOptions =
        col.format ??
        (col.withTime
          ? { dateStyle: "medium", timeStyle: "short" }
          : { dateStyle: "medium" })
      return (
        <span className="whitespace-nowrap" suppressHydrationWarning>
          {new Intl.DateTimeFormat(col.locale ?? ctx.locale, {
            timeZone: ctx.timeZone,
            ...format,
          }).format(d)}
        </span>
      )
    }

    case "badge":
      return <StatusBadge value={value} options={col.options} />

    case "boolean": {
      const yes = Boolean(value)
      const label = yes ? col.trueLabel : col.falseLabel
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5",
            yes ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
          )}
        >
          {yes ? <Check className="size-4" /> : <X className="size-4" />}
          {label ? <span className="text-sm">{label}</span> : null}
          {!label ? <span className="sr-only">{yes ? ctx.yes : ctx.no}</span> : null}
        </span>
      )
    }

    case "link": {
      const href = col.href(row)
      const content = col.label?.(row) ?? String(value)
      const className =
        "inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
      return col.external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
          {content}
          <ExternalLink className="size-3" />
        </a>
      ) : (
        <Link href={href} className={className}>
          {content}
        </Link>
      )
    }

    case "progress": {
      const max = col.max ?? 100
      const pct = Math.min(100, Math.max(0, (Number(value) / max) * 100))
      return (
        <div className="flex items-center gap-2">
          <div
            className="h-2 w-24 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={Math.round(pct)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-xs tabular-nums text-muted-foreground">
            {new Intl.NumberFormat(ctx.locale, { style: "percent" }).format(pct / 100)}
          </span>
        </div>
      )
    }

    case "tags": {
      const items = Array.isArray(value) ? value : [value]
      const max = col.max ?? 2
      const shown = items.slice(0, max)
      const rest = items.length - shown.length
      return (
        <div className="flex flex-wrap items-center gap-1">
          {shown.map((t) => {
            const key = String(t)
            const option = col.options?.[key]
            return option ? (
              <StatusBadge key={key} value={key} options={col.options} />
            ) : (
              <Badge key={key} variant="secondary" className="font-normal">
                {key}
              </Badge>
            )
          })}
          {rest > 0 ? (
            <Badge variant="outline" className="font-normal">
              +{new Intl.NumberFormat(ctx.locale).format(rest)}
            </Badge>
          ) : null}
        </div>
      )
    }

    default:
      return String(value)
  }
}

/* -------------------------------------------------------------------------- */
/*  Plain-text value of any cell (sorting, search, CSV export)                 */
/* -------------------------------------------------------------------------- */

function fieldText<T>(f: CellField<T>, row: T): string {
  if (f.type === "group") return groupText(f.fields, row)
  if (f.type === "avatar") return f.name(row) ?? ""
  // No meaningful text for these (a URL, a render function, a bar).
  if (f.type === "image" || f.type === "custom" || f.type === "progress") return ""
  const v = getCellValue(row, f)
  if (isEmpty(v)) return ""
  if (f.type === "badge") return f.options[String(v)]?.label ?? String(v)
  if (Array.isArray(v)) return v.join(" ")
  return String(v)
}

function groupText<T>(fields: CellField<T>[], row: T): string {
  return fields.map((f) => fieldText(f, row)).filter(Boolean).join(" ")
}

/**
 * The value a column exposes to the table. For `group` columns without an
 * explicit `accessor`, it is the combined text of all parts, so search,
 * sorting and CSV export just work.
 */
export function getColumnValue<T>(
  row: T,
  col: { key?: string; accessor?: (row: T) => unknown } & CellTypeSpec<T>
): unknown {
  if (col.accessor) return col.accessor(row)
  if (col.type === "group") return groupText(col.fields, row)
  return getCellValue(row, col)
}
