"use client"

import { useDir } from "./direction"

import * as React from "react"
import { MoreHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { ConfirmDialog } from "./confirm-dialog"
import type { DataTableLabels, RowAction, RowActionsProp } from "./types"

interface RowActionsMenuProps<T> {
  row: T
  actions: RowActionsProp<T>
  labels: DataTableLabels
}

export function RowActionsMenu<T>({ row, actions, labels }: RowActionsMenuProps<T>) {
  const resolved = React.useMemo(
    () =>
      (typeof actions === "function" ? actions(row) : actions).filter(
        (a) => !a.hidden?.(row)
      ),
    [actions, row]
  )
  const [pending, setPending] = React.useState<RowAction<T> | null>(null)
  const dir = useDir()

  if (resolved.length === 0) return null

  const run = (action: RowAction<T>) => {
    if (action.confirm) {
      setPending(action)
      return
    }
    void action.onClick?.(row)
  }

  const labelOf = (a: RowAction<T>) =>
    typeof a.label === "function" ? a.label(row) : a.label

  const renderItems = (items: RowAction<T>[]): React.ReactNode =>
    items
      .filter((a) => !a.hidden?.(row))
      .map((a) => {
        const Icon = a.icon
        const destructive = a.variant === "destructive"
        const itemClass = cn(
          destructive && "text-destructive focus:bg-destructive/10 focus:text-destructive"
        )
        const iconClass = cn("size-4", destructive && "text-destructive")

        return (
          <React.Fragment key={a.id}>
            {a.separatorBefore ? <DropdownMenuSeparator /> : null}
            {a.children?.length ? (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger disabled={a.disabled?.(row)}>
                  {Icon ? <Icon className="size-4" /> : null}
                  {labelOf(a)}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent dir={dir}>
                  {renderItems(a.children)}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            ) : (
              <DropdownMenuItem
                className={itemClass}
                disabled={a.disabled?.(row)}
                onSelect={() => run(a)}
              >
                {Icon ? <Icon className={iconClass} /> : null}
                {labelOf(a)}
                {a.shortcut ? (
                  <DropdownMenuShortcut>{a.shortcut}</DropdownMenuShortcut>
                ) : null}
              </DropdownMenuItem>
            )}
          </React.Fragment>
        )
      })

  return (
    // Stops clicks (including ones from portals) reaching the row's onClick.
    <div onClick={(e) => e.stopPropagation()} className="flex justify-end">
      <DropdownMenu dir={dir}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8 data-[state=open]:bg-muted">
            <MoreHorizontal className="size-4" />
            <span className="sr-only">{labels.actions}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent dir={dir} align="end" className="min-w-44">
          <DropdownMenuLabel>{labels.actions}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {renderItems(resolved)}
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null)
        }}
        title={pending?.confirm?.title ?? ""}
        description={pending?.confirm?.description}
        confirmLabel={pending?.confirm?.confirmLabel ?? labels.confirm}
        cancelLabel={pending?.confirm?.cancelLabel ?? labels.cancel}
        destructive={pending?.variant === "destructive"}
        onConfirm={() => pending?.onClick?.(row)}
      />
    </div>
  )
}
