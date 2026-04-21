export const fmtNum = (n) => n?.toLocaleString("id-ID") ?? "0";

export const fmtDate = (s) => new Date(s).toLocaleDateString("id-ID", { 
  day: "2-digit", 
  month: "short", 
  year: "numeric" 
});

export const truncate = (s, n) => s?.length > n ? s.slice(0, n) + "…" : s;

export const PIE_COLORS = ["#4f8ef7", "#7c6af7", "#34d399", "#fbbf24", "#f87171"];

export const DESIGN_TOKENS = {
  bg:       "#0d0f14",
  surface:  "#161923",
  card:     "#1c2130",
  border:   "#252d3d",
  accent:   "#4f8ef7",
  accent2:  "#7c6af7",
  green:    "#34d399",
  amber:    "#fbbf24",
  red:      "#f87171",
  muted:    "#6b7a9b",
  text:     "#e2e8f0",
  textDim:  "#94a3b8",
};
