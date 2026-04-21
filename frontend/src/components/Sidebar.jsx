import { Link, useLocation } from "react-router-dom";
import { DESIGN_TOKENS as C } from "../utils/helpers";

const NAV = [
  { path: "/dashboard", label: "Dashboard", icon: "▦" },
  { path: "/links", label: "Link Saya", icon: "⇗" },
];

export default function Sidebar({ user, onLogout }) {
  const location = useLocation();

  return (
    <nav style={{ width: 220, background: C.surface, borderRight: `1px solid ${C.border}`, padding: "28px 0", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "0 20px 28px" }}>
        <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: C.accent }}>inSHORT</p>
      </div>
      {NAV.map(n => (
        <Link 
          key={n.path} 
          to={n.path} 
          style={{
            display: "flex", alignItems: "center", gap: 10, padding: "10px 20px",
            background: location.pathname === n.path ? `${C.accent}18` : "none",
            border: "none", color: location.pathname === n.path ? C.accent : C.muted, 
            cursor: "pointer", fontSize: 13, textDecoration: "none"
          }}
        >
          <span>{n.icon}</span>
          {n.label}
        </Link>
      ))}
      <div style={{ flex: 1 }} />
      <div style={{ padding: 20, borderTop: `1px solid ${C.border}` }}>
        <p style={{ margin: 0, fontSize: 12, fontWeight: 600 }}>{user.name}</p>
        <button onClick={onLogout} style={{ background: "none", border: "none", color: C.red, fontSize: 11, cursor: "pointer", padding: 0, marginTop: 4 }}>Logout</button>
      </div>
    </nav>
  );
}
