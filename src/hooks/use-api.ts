"use client";

import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { api } from "@/lib/api";
import type { ApiResponse } from "@/types";

export interface UseApiResult<T> {
  data: T | null;
  loading: boolean;
  error: string;
  reload: () => Promise<void>;
  setData: Dispatch<SetStateAction<T | null>>;
}

/**
 * Small data-fetching hook used by dashboard pages.
 * Pass `null` as the path to skip fetching until something is ready.
 */
export function useApi<T = unknown>(path: string | null): UseApiResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(Boolean(path));
  const [error, setError] = useState("");

  const load = useCallback(async (): Promise<void> => {
    if (!path) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await api<ApiResponse<T>>(path);
      setData(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load this information.");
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
