"use client";

import Image from "next/image";
import { Gamepad2 } from "lucide-react";
import { useState } from "react";

export function DemoGameImage({ src, alt, sizes, eager = false, fallback }: {
  src: string; alt: string; sizes: string; eager?: boolean; fallback: string;
}) {
  const [failed, setFailed] = useState(false);
  return <div className="demo-image">
    {failed ? <span className="demo-image-fallback" role="img" aria-label={alt}>
      <Gamepad2 size={36} /><span>{fallback}</span>
    </span> : <Image src={src} alt={alt} fill sizes={sizes} loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"} onError={() => setFailed(true)} />}
  </div>;
}
