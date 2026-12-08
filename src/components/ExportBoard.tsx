"use client";

import type { BoardRow } from "@/lib/domain/types";

/**
 * Quote a text cell and neutralise spreadsheet formulas. Names and symbols come
 * from CMC, so a value starting with = + - @ would execute when the file opens
 * in Excel or Sheets.
 */
function csvText(value: string | null | undefined): string {
  const text = value ?? "";
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

function toCsv(rows: BoardRow[]): string {
  const header = [
    "symbol",
    "name",
    "assetType",
    "wrappers",
    "tokenizedMarketCapUsd",
    "spreadBps",
    "referencePriceUsd",
    "flags",
  ];
  const lines = [header.join(",")];
  for (const row of rows) {
    const cells = [
      csvText(row.asset.symbol),
      csvText(row.asset.name),
      csvText(row.asset.assetType),
      row.wrapperCount,
      row.totalTokenizedMarketCapUsd,
      row.snapshot.spreadBps ?? "",
      row.snapshot.referencePriceUsd ?? "",
      csvText(row.snapshot.assetFlags.join(";")),
    ];
    lines.push(cells.join(","));
  }
  return lines.join("\n");
}

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ExportBoard({ rows }: { rows: BoardRow[] }) {
  const disabled = rows.length === 0;
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        className="nb-btn bg-white"
        onClick={() => download("wrapper-check-board.csv", toCsv(rows), "text/csv")}
        disabled={disabled}
      >
        Export CSV
      </button>
      <button
        type="button"
        className="nb-btn bg-white"
        onClick={() =>
          download("wrapper-check-board.json", JSON.stringify(rows, null, 2), "application/json")
        }
        disabled={disabled}
      >
        Export JSON
      </button>
    </div>
  );
}
