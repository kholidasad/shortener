import { useState, useEffect, useCallback } from "react";
import { linksApi } from "../api";
import { DESIGN_TOKENS as C, fmtNum, fmtDate, truncate } from "../utils/helpers";
import Badge from "../components/Badge";
import CopyBtn from "../components/CopyBtn";

export default function LinksPage({ onAnalytics }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ original_url: "", title: "", custom_alias: "" });

  const fetchLinks = useCallback(() => {
    setLoading(true);
    linksApi.getAll()
      .then(data => setLinks(data.links || []))
      .catch(err => {
        console.error(err);
        setLinks([]);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchLinks(); }, [fetchLinks]);

  const filtered = links.filter(l =>
    l.title?.toLowerCase().includes(search.toLowerCase()) ||
    l.slug.toLowerCase().includes(search.toLowerCase()) ||
    l.original_url.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async () => {
    if (!form.original_url) return;
    try {
      await linksApi.create(form);
      setForm({ original_url: "", title: "", custom_alias: "" });
      setShowCreate(false);
      fetchLinks();
    } catch (err) {
      alert(err.message);
    }
  };

  const toggleActive = async (id, currentStatus) => {
    try {
      await linksApi.update(id, { is_active: !currentStatus });
      fetchLinks();
    } catch (err) {
      alert(err.message);
    }
  };

  const deleteLink = async (id) => {
    if (!confirm("Hapus link ini?")) return;
    try {
      await linksApi.delete(id);
      fetchLinks();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Cari link, slug, atau URL..."
          style={{ flex: 1, minWidth: 200, background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, padding: "9px 14px", color: C.text, fontSize: 13, outline: "none" }}
        />
        <button
          onClick={() => setShowCreate(!showCreate)}
          style={{ background: C.accent, border: "none", borderRadius: 8, padding: "9px 18px", color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer" }}
        >+ Buat Link</button>
      </div>

      {showCreate && (
        <div style={{ background: C.card, border: `1px solid color-mix(in srgb, ${C.accent}, transparent 80%)`, borderRadius: 14, padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
          <p style={{ margin: 0, fontWeight: 600, color: C.text }}>Buat Link Baru</p>
          {[
            { key: "original_url", placeholder: "URL lengkap (https://...)", label: "URL Tujuan *" },
            { key: "title", placeholder: "Nama / judul link (opsional)", label: "Judul" },
            { key: "custom_alias", placeholder: "alias-kustom (opsional)", label: "Custom Alias" },
          ].map(({ key, placeholder, label }) => (
            <div key={key}>
              <label style={{ fontSize: 11, color: C.muted, display: "block", marginBottom: 4 }}>{label}</label>
              <input
                value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
                placeholder={placeholder}
                style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 7, padding: "8px 12px", color: C.text, fontSize: 13, outline: "none", boxSizing: "border-box" }}
              />
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button onClick={() => setShowCreate(false)} style={{ background: "none", border: `1px solid ${C.border}`, borderRadius: 7, padding: "7px 16px", color: C.muted, cursor: "pointer", fontSize: 13 }}>Batal</button>
            <button onClick={handleCreate} style={{ background: C.accent, border: "none", borderRadius: 7, padding: "7px 16px", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 13 }}>Buat</button>
          </div>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: C.muted }}>Memuat link...</div>
        ) : filtered.map(link => (
          <div key={link.id} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "16px 20px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 180 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{link.title || link.slug}</span>
                <Badge active={link.is_active} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 12, color: C.accent, fontWeight: 500 }}>{link.short_url}</span>
                <CopyBtn text={link.short_url} />
              </div>
              <p style={{ margin: "4px 0 0", fontSize: 11, color: C.muted }}>{truncate(link.original_url, 60)}</p>
            </div>
            <div style={{ textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: 22, fontWeight: 700, color: C.text }}>{fmtNum(link.click_count)}</p>
              <p style={{ margin: 0, fontSize: 11, color: C.muted }}>klik</p>
            </div>
            <div style={{ fontSize: 11, color: C.muted, textAlign: "right" }}>{fmtDate(link.created_at)}</div>
            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={() => onAnalytics(link)} style={{ background: `color-mix(in srgb, ${C.accent}, transparent 90%)`, border: "none", borderRadius: 7, padding: "6px 12px", color: C.accent, fontSize: 12, cursor: "pointer", fontWeight: 500 }}>Analitik</button>
              <button onClick={() => toggleActive(link.id, link.is_active)} style={{ background: link.is_active ? `${C.amber}15` : `${C.green}15`, border: "none", borderRadius: 7, padding: "6px 12px", color: link.is_active ? C.amber : C.green, fontSize: 12, cursor: "pointer", fontWeight: 500 }}>
                {link.is_active ? "Nonaktifkan" : "Aktifkan"}
              </button>
              <button onClick={() => deleteLink(link.id)} style={{ background: `${C.red}12`, border: "none", borderRadius: 7, padding: "6px 12px", color: C.red, fontSize: 12, cursor: "pointer" }}>Hapus</button>
            </div>
          </div>
        ))}
        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: 40, color: C.muted }}>Tidak ada link ditemukan</div>
        )}
      </div>
    </div>
  );
}
