/** Parse a CSV string, including quoted fields and escaped quotes. */
export function parseCsv(text: string): Record<string, string>[] {
  const table = parseCsvTable(text);
  if (table.length === 0) return [];
  const headers = table[0].map((header) => header.trim());
  return table.slice(1).map((cells) => {
    const record: Record<string, string> = {};
    headers.forEach((header, cellIndex) => {
      if (!header || header in record) return;
      record[header] = (cells[cellIndex] ?? "").trim();
    });
    return record;
  });
}

export function csvHeaders(text: string): string[] {
  const table = parseCsvTable(text);
  return (table[0] ?? []).map((header) => header.trim()).filter(Boolean);
}

function parseCsvTable(text: string): string[][] {
  const source = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];

    if (inQuotes) {
      if (character === '"') {
        if (source[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += character;
      }
      continue;
    }

    if (character === '"') {
      inQuotes = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n") {
      row.push(field);
      field = "";
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
    } else if (character !== "\r") {
      field += character;
    }
  }

  row.push(field);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  return rows;
}
