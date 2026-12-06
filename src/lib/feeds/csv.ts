/**
 * Escapes a value for RFC-4180 CSV and prevents spreadsheet formula injection
 * (=, +, -, @, tab, CR prefixes).
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '""';
  let str = String(value).replace(/\r?\n/g, " ").trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function buildCsvDocument(headers: string[], rows: Array<Array<string | number | null | undefined>>): string {
  const headerLine = headers.map((h) => escapeCsvCell(h)).join(",");
  const dataLines = rows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(","));
  return [headerLine, ...dataLines].join("\r\n") + "\r\n";
}
