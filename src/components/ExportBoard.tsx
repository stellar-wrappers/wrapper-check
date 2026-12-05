"use client";

import type { BoardRow } from "@/lib/domain/types";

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
      row.asset.symbol,
      `"${row.asset.name.replace(/"/g, '""')}"`,
      row.asset.assetType,
      row.wrapperCount,
      row.totalTokenizedMarketCapUsd,
      row.snapshot.spreadBps ?? "",
      row.snapshot.referencePriceUsd ?? "",
      `"${row.snapshot.assetFlags.join(";")}"`,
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
