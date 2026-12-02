"use client";

import { useEffect, useState } from "react";

/**
 * Returns a blob URL previewing `file`, revoked when the file changes or the
 * component unmounts.
 *
 * The URL is created inside the effect (not in `useMemo`) so the effect cleanup
 * and creation stay paired: with `useMemo`, React's Strict Mode re-run of the
 * effect revoked the URL that the memo kept returning, and the preview broke.
 */
export function useObjectUrl(file: File | undefined): string | undefined {
  const [url, setUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!file) {
      setUrl(undefined);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return url;
}
