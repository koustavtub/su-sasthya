"use client";

import { useEffect } from "react";

/** Applies dark/light mode from OS preference (ignores saved theme). */
export function useSystemTheme() {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");

    function apply() {
      document.documentElement.classList.toggle("dark", mq.matches);
    }

    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
}
