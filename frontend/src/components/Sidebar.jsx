import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { DESIGN_TOKENS as C } from "../utils/helpers";

const NAV = [
  { path: "/dashboard", label: "Dashboard", icon: "▦" },
  { path: "/links", label: "Link Saya", icon: "⇗" },
  { path: "/settings", label: "Pengaturan", icon: "⚙" },
];

export default function Sidebar({ user, onLogout }) {
  const location = useLocation();
  const [mode, setMode] = useState(document.documentElement.getAttribute('data-theme') || 'dark');

  const toggleTheme = () => {
    const newMode = mode === 'dark' ? 'light' : 'dark';
    setMode(newMode);
    document.documentElement.setAttribute('data-theme', newMode);
    localStorage.setItem('theme-mode', newMode);
  };

  // Sync state if changed from settings page
  useEffect(() => {
    const observer = new MutationObserver(() => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      if (currentTheme !== mode) setMode(currentTheme);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, [mode]);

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
            background: location.pathname === n.path ? `color-mix(in srgb, ${C.accent}, transparent 90%)` : "none",
            border: "none", color: location.pathname === n.path ? C.accent : C.muted, 
            cursor: "pointer", fontSize: 13, textDecoration: "none"
          }}
        >
          <span>{n.icon}</span>
          {n.label}
        </Link>
      ))}
      <div style={{ flex: 1 }} />
      
      <div style={{ padding: 20, borderTop: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: C.text }}>{user.name}</p>
          <button onClick={onLogout} style={{ background: "none", border: "none", color: C.red, fontSize: 11, cursor: "pointer", padding: 0, marginTop: 4 }}>Logout</button>
        </div>
        <button 
          onClick={toggleTheme}
          title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
          style={{ 
            background: `color-mix(in srgb, ${C.accent}, transparent 92%)`, 
            border: `1px solid color-mix(in srgb, ${C.accent}, transparent 80%)`,
            borderRadius: 8, width: 32, height: 32, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, transition: "all 0.2s"
          }}
        >
          {mode === 'dark' ? '🌙' : '☀️'}
        </button>
      </div>
    </nav>
  );
}
