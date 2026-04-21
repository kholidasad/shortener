import { useState } from "react";
import { authApi } from "../api";
import { DESIGN_TOKENS as C } from "../utils/helpers";

export default function LoginPage({ onLoginSuccess }) {
  const [authForm, setAuthForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { token, user } = await authApi.login(authForm);
      localStorage.setItem('token', token);
      onLoginSuccess(user);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      background: C.bg, 
      minHeight: "100vh", 
      display: "flex", 
      alignItems: "center", 
      justifyContent: "center", 
      color: C.text,
      padding: "20px"
    }}>
      <form onSubmit={handleLogin} style={{ 
        background: C.card, 
        padding: "40px", 
        borderRadius: "24px", 
        border: `1px solid ${C.border}`, 
        width: "100%", 
        maxWidth: "400px",
        boxShadow: "0 20px 40px rgba(0,0,0,0.4)"
      }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <h1 style={{ fontSize: "32px", fontWeight: 800, color: C.accent, margin: 0 }}>inSHORT</h1>
          <p style={{ color: C.muted, marginTop: "8px", fontSize: "14px" }}>Masuk ke akun Anda</p>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: C.muted, marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Email</label>
          <input 
            type="email"
            required
            placeholder="nama@email.com"
            value={authForm.email} onChange={e => setAuthForm({...authForm, email: e.target.value})}
            style={{ 
              width: "100%", 
              background: C.surface, 
              border: `1px solid ${C.border}`, 
              borderRadius: "12px", 
              padding: "14px 16px", 
              color: C.text, 
              outline: "none", 
              boxSizing: "border-box",
              fontSize: "15px",
              transition: "border-color 0.2s"
            }} 
          />
        </div>

        <div style={{ marginBottom: "28px" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: C.muted, marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Password</label>
          <input 
            type="password" 
            required
            placeholder="••••••••"
            value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})}
            style={{ 
              width: "100%", 
              background: C.surface, 
              border: `1px solid ${C.border}`, 
              borderRadius: "12px", 
              padding: "14px 16px", 
              color: C.text, 
              outline: "none", 
              boxSizing: "border-box",
              fontSize: "15px"
            }} 
          />
        </div>

        <button 
          disabled={loading}
          style={{ 
            width: "100%", 
            background: C.accent, 
            border: "none", 
            borderRadius: "12px", 
            padding: "14px", 
            color: "#fff", 
            fontWeight: 700, 
            fontSize: "16px",
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.7 : 1,
            transition: "transform 0.1s, filter 0.2s"
          }}
        >
          {loading ? "Memproses..." : "Masuk Sekarang"}
        </button>
      </form>
    </div>
  );
}
