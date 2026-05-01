import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell
} from "recharts";
import { linksApi } from "../api";
import { DESIGN_TOKENS as C, PIE_COLORS, fmtNum } from "../utils/helpers";
import StatCard from "../components/StatCard";
import CustomTooltip from "../components/CustomTooltip";

export default function AnalyticsPage({ link, onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    linksApi.getAnalytics(link.id)
      .then(setData)
      .finally(() => setLoading(false));
  }, [link.id]);

  if (loading) return <div style={{ color: C.muted }}>Memuat analitik...</div>;
  if (!data) return <div style={{ color: C.red }}>Gagal memuat analitik.</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <button onClick={onBack} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 12px", color: C.muted, cursor: "pointer", fontSize: 13 }}>← Kembali</button>
        <div>
          <p style={{ margin: 0, fontWeight: 600, color: C.text, fontSize: 16 }}>{link.title || link.slug}</p>
          <p style={{ margin: 0, fontSize: 12, color: C.accent }}>{window.location.origin}/{link.slug}</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <StatCard label="Total Klik" value={link.click_count} color={C.accent} />
        <StatCard label="Pengunjung Unik" value={data.unique_visitors} color={C.accent2} />
        <StatCard
          label="Konversi"
          value={Math.round((link.click_count / (data.unique_visitors || 1)) * 100)}
          sub="% unique"
          color={C.green}
        />
      </div>

      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 24 }}>
        <p style={{ margin: "0 0 16px", fontWeight: 600, color: C.text }}>Klik per Hari (14 Hari Terakhir)</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data.clicks_by_day} margin={{ left: -20, right: 4, top: 4 }}>
            <CartesianGrid stroke={C.border} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="clicks" fill={C.accent} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 20, flex: 1, minWidth: 220 }}>
          <p style={{ margin: "0 0 14px", fontWeight: 600, color: C.text, fontSize: 14 }}>Perangkat</p>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <PieChart width={110} height={110}>
              <Pie data={data.by_device} dataKey="clicks" cx={50} cy={50} innerRadius={28} outerRadius={50} paddingAngle={3}>
                {data.by_device?.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
            </PieChart>
          </div>
        </div>
      </div>
    </div>
  );
}
