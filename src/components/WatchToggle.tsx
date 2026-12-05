"use client";

import { useEffect, useState } from "react";

const KEY = "wrapper-check:watchlist";

export interface WatchEntry {
  slug: string;
  symbol: string;
  thresholdBps: number;
}

function readList(): WatchEntry[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as WatchEntry[];
  } catch {
    return [];
  }
}

function writeList(list: WatchEntry[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function WatchToggle({ slug, symbol }: { slug: string; symbol: string }) {
  const [watched, setWatched] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWatched(readList().some((entry) => entry.slug === slug));
  }, [slug]);

  function toggle() {
    const list = readList();
    if (list.some((entry) => entry.slug === slug)) {
      writeList(list.filter((entry) => entry.slug !== slug));
      setWatched(false);
    } else {
      writeList([...list, { slug, symbol, thresholdBps: 200 }]);
      setWatched(true);
    }
  }

  return (
    <button type="button" onClick={toggle} className="nb-btn bg-white">
      {watched ? "Watching" : "Watch this asset"}
    </button>
  );
}
