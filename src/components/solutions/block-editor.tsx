"use client";

import type { PartialBlock } from "@blocknote/core";
import { ar } from "@blocknote/core/locales";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/shadcn";
import "@blocknote/shadcn/style.css";
import { useTheme } from "next-themes";

export type EditorContent = Record<string, unknown>[];

export type BlockEditorProps = {
  initialContent?: EditorContent;
  editable?: boolean;
  onChange?: (content: EditorContent) => void;
};

export default function BlockEditor({
  initialContent,
  editable = true,
  onChange,
}: BlockEditorProps) {
  const { resolvedTheme } = useTheme();

  const editor = useCreateBlockNote({
    dictionary: ar,
    // BlockNote throws on an empty array
    initialContent: initialContent?.length
      ? (initialContent as PartialBlock[])
      : undefined,
  });

  return (
    <div dir="rtl">
      <BlockNoteView
        editor={editor}
        editable={editable}
        theme={resolvedTheme === "dark" ? "dark" : "light"}
        onChange={() =>
          onChange?.(editor.document as unknown as EditorContent)
        }
      />
    </div>
  );
}