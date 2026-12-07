"use client";

import { useEffect, useState } from "react";

import { readWatchlist, writeWatchlist } from "@/lib/watchlist";

export function WatchToggle({ slug, symbol }: { slug: string; symbol: string }) {
  const [watched, setWatched] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWatched(readWatchlist().some((entry) => entry.slug === slug));
  }, [slug]);

  function toggle() {
    const list = readWatchlist();
    if (list.some((entry) => entry.slug === slug)) {
      writeWatchlist(list.filter((entry) => entry.slug !== slug));
      setWatched(false);
    } else {
      writeWatchlist([...list, { slug, symbol, thresholdBps: 200 }]);
      setWatched(true);
    }
  }

  return (
    <button type="button" onClick={toggle} className="nb-btn bg-white">
      {watched ? "Watching" : "Watch this asset"}
    </button>
  );
}
