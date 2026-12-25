export function toPlainText(node: unknown): string {
  if (Array.isArray(node)) {
    return node.map(toPlainText).filter(Boolean).join(" ");
  }

  if (node && typeof node === "object") {
    return Object.entries(node)
      .map(([key, value]) =>
        key === "text" && typeof value === "string" ? value : toPlainText(value),
      )
      .filter(Boolean)
      .join(" ");
  }

  return "";
}