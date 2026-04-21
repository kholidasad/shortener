import { useState, useEffect } from "react";
import { DESIGN_TOKENS as C } from "../utils/helpers";

export default function ThemeSettings() {
  const [primary, setPrimary] = useState(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || "#4f8ef7");
  const [secondary, setSecondary] = useState(getComputedStyle(document.documentElement).getPropertyValue('--accent2').trim() || "#7c6af7");
  const [mode, setMode] = useState(document.documentElement.getAttribute('data-theme') || 'dark');

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', primary);
    localStorage.setItem('theme-primary', primary);
  }, [primary]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent2', secondary);
    localStorage.setItem('theme-secondary', secondary);
  }, [secondary]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
    localStorage.setItem('theme-mode', mode);
  }, [mode]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Color Settings */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16 }}>
        <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 600 }}>Warna Tema</h3>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: "block", fontSize: 11, color: C.textDim, marginBottom: 4 }}>Primer</label>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input 
                type="color" 
                value={primary} 
                onChange={(e) => setPrimary(e.target.value)}
                style={{ padding: 0, border: "none", background: "none", width: 24, height: 24, cursor: "pointer" }}
              />
              <span style={{ fontSize: 12, fontFamily: "monospace", color: C.text }}>{primary}</span>
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: "block", fontSize: 11, color: C.textDim, marginBottom: 4 }}>Sekunder</label>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input 
                type="color" 
                value={secondary} 
                onChange={(e) => setSecondary(e.target.value)}
                style={{ padding: 0, border: "none", background: "none", width: 24, height: 24, cursor: "pointer" }}
              />
              <span style={{ fontSize: 12, fontFamily: "monospace", color: C.text }}>{secondary}</span>
            </div>
          </div>
        </div>
        <button 
          onClick={() => {
            setPrimary("#4f8ef7");
            setSecondary("#7c6af7");
          }}
          style={{ 
            marginTop: 12, background: "none", border: `1px solid ${C.border}`, 
            color: C.textDim, fontSize: 10, padding: "4px 8px", borderRadius: 4, cursor: "pointer"
          }}
        >
          Reset Default Warna
        </button>
      </div>
    </div>
  );
}
