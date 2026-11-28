"use client";

import { useState, type CSSProperties } from "react";

export default function DraftImage({ src, alt, style }: { src?: string | null; alt: string; style: CSSProperties }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (src && !src.includes("via.placeholder.com") && src !== failedSrc) {
    return <img src={src} alt={alt} style={style} loading="lazy" onError={() => setFailedSrc(src)} />;
  }

  const initials = alt.split(/\s+/).slice(0, 2).map((word) => word.charAt(0)).join("").toUpperCase();
  return (
    <span role="img" aria-label={alt} style={{ ...style, display: "inline-grid", placeItems: "center", background: "#1e293b", color: "#f8fafc", fontWeight: 700 }}>
      {initials}
    </span>
  );
}
