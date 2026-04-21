import { DESIGN_TOKENS as C, fmtNum } from "../utils/helpers";

export default function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 14px", fontSize: 13 }}>
      <p style={{ margin: 0, color: C.muted, fontSize: 11 }}>{label}</p>
      <p style={{ margin: "4px 0 0", color: C.text, fontWeight: 600 }}>{fmtNum(payload[0].value)} klik</p>
    </div>
  );
}
