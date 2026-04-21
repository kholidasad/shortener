import { DESIGN_TOKENS as C, fmtNum } from "../utils/helpers";

export default function StatCard({ label, value, sub, color = C.accent }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "20px 24px", flex: 1, minWidth: 150 }}>
      <p style={{ margin: 0, fontSize: 12, color: C.muted, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600 }}>{label}</p>
      <p style={{ margin: "8px 0 4px", fontSize: 32, fontWeight: 700, color, letterSpacing: "-0.02em" }}>{fmtNum(value)}</p>
      {sub && <p style={{ margin: 0, fontSize: 12, color: C.muted }}>{sub}</p>}
    </div>
  );
}
