"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "anomaly-command-center-operator";

export function useOperatorName() {
  const [operatorName, setOperatorName] = useState("Ops Desk");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored?.trim()) {
      setOperatorName(stored);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, operatorName || "Ops Desk");
  }, [hydrated, operatorName]);

  return [operatorName, setOperatorName] as const;
}
