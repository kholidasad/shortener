import ThemeSettings from "../components/ThemeSettings";

export default function Settings() {
  return (
    <div style={{ maxWidth: 600 }}>
      <p style={{ color: "#94a3b8", fontSize: 14, marginBottom: 24 }}>
        Kustomisasi tampilan aplikasi sesuai keinginan Anda.
      </p>
      
      <section>
        <ThemeSettings />
      </section>
    </div>
  );
}
