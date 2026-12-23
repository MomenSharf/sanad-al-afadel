import "server-only";

import * as XLSX from "xlsx";

const MAX_ROWS = 100_000;

function toText(value: unknown) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value ?? "").trim();
}

export async function parseExcel(file: File, searchable: string[]) {
  const buffer = Buffer.from(await file.arrayBuffer());
  const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];

  const [header = [], ...body] = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: "",
    blankrows: false,
  });

  const columns = Array.from(header, (label, i) => ({
    key: `col_${i + 1}`,
    label: toText(label) || `عمود ${i + 1}`,
    searchable: searchable.includes(`col_${i + 1}`),
  }));

  if (!columns.length || !body.length) throw new Error("الملف فارغ");
  if (body.length > MAX_ROWS) throw new Error("عدد الصفوف أكبر من المسموح");

  const records = body.map((row, index) => {
    const values = columns.map((_, i) => toText(row[i]));

    return {
      rowNumber: index + 1,
      data: Object.fromEntries(columns.map((c, i) => [c.key, values[i]])),
      searchText: values.filter((v, i) => v && columns[i].searchable).join(" "),
    };
  });

  return { columns, records };
}
