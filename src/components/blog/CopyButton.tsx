"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="absolute top-3 right-3 p-1.5 border border-dark-500 text-slate-400 hover:text-white hover:border-pixel-blue transition-all"
      aria-label={copied ? "Copied!" : "Copy code"}
    >
      {copied ? <Check size={12} className="text-pixel-green" /> : <Copy size={12} />}
    </button>
  );
}

