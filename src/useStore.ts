import { useRef, useState } from "react";
import { decode, fresh, persist, encode } from "./storage";
import type { Data } from "./types";
export function useStore(demo: boolean) {
  const key = demo ? "repwell.demo" : "repwell.local";
  const raw = useRef<string | null>(null);
  const [error, warn] = useState("");
  const [d, set] = useState(() => {
    try {
      raw.current = localStorage.getItem(key);
      return raw.current ? decode(raw.current) : demo ? sample() : fresh();
    } catch {
      warn(
        "Cannot read local data. Export the original before restoring a valid backup.",
      );
      return fresh();
    }
  });
  function save(p: Partial<Data>, restore = false) {
    const next = { ...d, ...p };
    try {
      if (
        !restore &&
        (error.startsWith("Cannot read") ||
          localStorage.getItem(key) !== raw.current)
      )
        throw Error();
      persist(localStorage, key, next);
      raw.current = encode(next);
      set(next);
      warn("");
      return true;
    } catch {
      warn(
        error ||
          "Change not saved. Check storage space or reload if another window changed your data.",
      );
      return false;
    }
  }
  return { d, save, error, raw: raw.current };
}

import { sample } from "./demo";
