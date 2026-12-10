export function csvCell(val) {
  let str = String(val ?? "");
  if (/^[=+\-@]/.test(str)) {
    str = "'" + str;
  }
  if (/[",\n\r]/.test(str)) {
    str = `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvDocument(headers, rows) {
  const headerLine = headers.map(csvCell).join(",");
  const bodyLines = rows.map((row) => row.map(csvCell).join(","));
  return "\uFEFF" + [headerLine, ...bodyLines].join("\r\n");
}
