import { useState, useEffect } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { authApi } from "./api";
import { DESIGN_TOKENS as C } from "./utils/helpers";
import Sidebar from "./components/Sidebar";
import DashboardPage from "./pages/Dashboard";
import LinksPage from "./pages/Links";
import AnalyticsPage from "./pages/Analytics";
import LoginPage from "./pages/Login";
import SettingsPage from "./pages/Settings";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyticsLink, setAnalyticsLink] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Initialize theme colors
    const primary = localStorage.getItem('theme-primary') || '#4f8ef7';
    const secondary = localStorage.getItem('theme-secondary') || '#7c6af7';
    const theme = localStorage.getItem('theme-mode') || 'dark';
    
    document.documentElement.style.setProperty('--accent', primary);
    document.documentElement.style.setProperty('--accent2', secondary);
    document.documentElement.setAttribute('data-theme', theme);

    const token = localStorage.getItem('token');
    if (token) {
      authApi.me()
        .then(setUser)
        .catch(() => {
          localStorage.removeItem('token');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  };

  const handleAnalytics = (link) => {
    setAnalyticsLink(link);
    navigate(`/analytics/${link.id}`);
  };

  if (loading) return <div style={{ background: C.bg, minHeight: "100vh", color: C.muted, display: "flex", alignItems: "center", justifyContent: "center" }}>Memuat...</div>;

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage onLoginSuccess={(u) => { setUser(u); navigate('/dashboard'); }} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div style={{ background: C.bg, minHeight: "100vh", color: C.text, fontFamily: "'Inter', sans-serif", display: "flex" }}>
      <Sidebar 
        user={user} 
        onLogout={handleLogout} 
      />

      <main style={{ flex: 1, padding: 32, overflowY: "auto" }}>
        <Routes>
          <Route path="/dashboard" element={
            <>
              <div style={{ marginBottom: 24 }}><h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Dashboard</h1></div>
              <DashboardPage />
            </>
          } />
          <Route path="/links" element={
            <>
              <div style={{ marginBottom: 24 }}><h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Link Saya</h1></div>
              <LinksPage onAnalytics={handleAnalytics} />
            </>
          } />
          <Route path="/analytics/:id" element={
            <>
              <div style={{ marginBottom: 24 }}><h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Analitik Link</h1></div>
              <AnalyticsPage link={analyticsLink} onBack={() => navigate('/links')} />
            </>
          } />
          <Route path="/settings" element={
            <>
              <div style={{ marginBottom: 24 }}><h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Pengaturan</h1></div>
              <SettingsPage />
            </>
          } />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}
