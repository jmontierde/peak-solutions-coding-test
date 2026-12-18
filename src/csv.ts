import type { OpenRequest } from "./types";

const FIELD_NEEDS_QUOTES = /[",\r\n]/;

function quoteField(value: string): string {
  if (!FIELD_NEEDS_QUOTES.test(value)) {
    return value;
  }

  return `"${value.replaceAll('"', '""')}"`;
}

export function toCsv(rows: readonly OpenRequest[]): string {
  const lines = [
    "id,title",
    ...rows.map((row) => `${quoteField(row.id)},${quoteField(row.title)}`),
  ];

  return `${lines.join("\n")}\n`;
}
