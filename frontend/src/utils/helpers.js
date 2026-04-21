export const fmtNum = (n) => n?.toLocaleString("id-ID") ?? "0";

export const fmtDate = (s) => new Date(s).toLocaleDateString("id-ID", { 
  day: "2-digit", 
  month: "short", 
  year: "numeric" 
});

export const truncate = (s, n) => s?.length > n ? s.slice(0, n) + "…" : s;

export const PIE_COLORS = ["#4f8ef7", "#7c6af7", "#34d399", "#fbbf24", "#f87171"];

export const DESIGN_TOKENS = {
  bg:       "var(--bg)",
  surface:  "var(--surface)",
  card:     "var(--card)",
  border:   "var(--border)",
  accent:   "var(--accent)",
  accent2:  "var(--accent2)",
  green:    "#34d399",
  amber:    "#fbbf24",
  red:      "#f87171",
  muted:    "var(--muted)",
  text:     "var(--text)",
  textDim:  "var(--text-dim)",
};
