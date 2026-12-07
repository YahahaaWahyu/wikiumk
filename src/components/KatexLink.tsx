"use client";

import { useEffect } from "react";

export default function KatexLink() {
  useEffect(() => {
    if (document.querySelector('link[href="/katex/katex.min.css"]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/katex/katex.min.css";
    document.head.appendChild(link);
  }, []);

  return null;
}
