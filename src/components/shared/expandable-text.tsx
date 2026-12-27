"use client";

import { useEffect, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export function ExpandableText({ text }: { text: string }) {
  const id = useId();
  const ref = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [isLong, setIsLong] = useState(false);

  useEffect(() => {
    const el = ref.current;
    // While expanded nothing is clipped, so keep the last measurement
    if (!el || expanded) return;

    const observer = new ResizeObserver(() => {
      setIsLong(el.scrollHeight > el.clientHeight + 1);
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, [text, expanded]);

  return (
    <div className="space-y-1">
      <p
        ref={ref}
        id={id}
        className={cn(
          "whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground",
          !expanded && "line-clamp-3",
        )}
      >
        {text}
      </p>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-controls={id}
          className="rounded-sm text-sm font-medium text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {expanded ? "عرض أقل" : "عرض المزيد"}
        </button>
      )}
    </div>
  );
}