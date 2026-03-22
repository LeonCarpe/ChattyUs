export default function CaseLoading() {
  return (
    <div style={{ padding: "2.5rem 0" }}>
      <div className="container-page" style={{ maxWidth: "840px", marginInline: "auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div className="skeleton" style={{ height: "28px", width: "60%", borderRadius: "var(--radius-sm)" }} />
          <div className="skeleton" style={{ height: "18px", width: "30%", borderRadius: "var(--radius-sm)" }} />
          <div className="skeleton" style={{ height: "120px", borderRadius: "var(--radius-lg)" }} />
          <div style={{ display: "flex", gap: "0.75rem" }}>
            {["A", "B", "C"].map((o) => (
              <div key={o} className="skeleton" style={{ height: "60px", flex: 1, borderRadius: "var(--radius-md)" }} />
            ))}
          </div>
          <div className="skeleton" style={{ height: "200px", borderRadius: "var(--radius-lg)" }} />
          <div className="skeleton" style={{ height: "200px", borderRadius: "var(--radius-lg)" }} />
        </div>
      </div>
    </div>
  );
}
