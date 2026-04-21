import { useState, useEffect } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from "recharts";
import { statsApi } from "../api";
import { DESIGN_TOKENS as C, fmtNum } from "../utils/helpers";
import StatCard from "../components/StatCard";
import CustomTooltip from "../components/CustomTooltip";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    statsApi.getDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: C.muted }}>Memuat dashboard...</div>;
  if (!data) return <div style={{ color: C.red }}>Gagal memuat data.</div>;

  const { stats, top_links, clicks_trend } = data;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <StatCard label="Total Link" value={stats.total_links} sub="link aktif" color={C.accent} />
        <StatCard label="Total Klik" value={stats.total_clicks} sub="semua link" color={C.accent2} />
        <StatCard label="Klik Hari Ini" value={stats.clicks_today} sub="24 jam terakhir" color={C.green} />
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 24 }}>
        <p style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 600, color: C.text }}>Tren Klik — 30 Hari Terakhir</p>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={clicks_trend} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <CartesianGrid stroke={C.border} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} interval={4} />
            <YAxis tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="clicks" stroke={C.accent} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 24 }}>
        <p style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 600, color: C.text }}>Link Terpopuler</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {top_links.map((l, i) => (
            <div key={l.slug} style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ width: 20, textAlign: "right", fontSize: 13, fontWeight: 700, color: i < 3 ? C.amber : C.muted }}>#{i + 1}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l.title || l.slug}</p>
                <p style={{ margin: 0, fontSize: 11, color: C.accent }}>{l.short_url}</p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 80, height: 4, background: C.border, borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ width: `${(l.click_count / (top_links[0]?.click_count || 1)) * 100}%`, height: "100%", background: C.accent, borderRadius: 4 }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: C.text, minWidth: 50, textAlign: "right" }}>{fmtNum(l.click_count)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
