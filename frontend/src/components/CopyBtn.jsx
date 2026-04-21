import { useState } from "react";
import { DESIGN_TOKENS as C } from "../utils/helpers";

export default function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      style={{ background: "none", border: `1px solid ${C.border}`, borderRadius: 6, color: copied ? C.green : C.muted, cursor: "pointer", fontSize: 11, padding: "2px 8px", transition: "color .2s" }}
    >{copied ? "✓ Disalin" : "Salin"}</button>
  );
}
