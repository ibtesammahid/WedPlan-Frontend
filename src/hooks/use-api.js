"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

/**
 * Small data-fetching hook used by dashboard pages.
 * Pass `null` as the path to skip fetching until something is ready.
 */
export function useApi(path) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(path));
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!path) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await api(path);
      setData(result.data);
    } catch (err) {
      setError(err.message || "Could not load this information.");
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    // Defer the first request so state updates happen outside the effect body.
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  return { data, loading, error, reload: load, setData };
}
