"use client";

import { useEffect, useState } from "react";

const SCAN_BADGE = {
  osteo:      { label: "Osteo",      bg: "#e0f2fe", color: "#0369a1" },
  total_body: { label: "Total Body", bg: "#f0fdf4", color: "#166534" },
};

function ScanBadge({ type }) {
  const b = SCAN_BADGE[type] ?? { label: type, bg: "#f3f4f6", color: "#374151" };
  return (
    <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: 10,
      fontSize: 11, fontWeight: 600, background: b.bg, color: b.color, marginRight: 4 }}>
      {b.label}
    </span>
  );
}

function fmtDate(d) {
  if (!d) return "—";
  const [y, m, day] = d.slice(0, 10).split("-");
  return `${day}/${m}/${y}`;
}

export default function DexaDemoPage() {
  const [data, setData] = useState(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    fetch("/api/demo/dexa").then((r) => r.json()).then(setData)
      .catch(() => setData({ patients: [] }));
  }, []);

  if (!data) return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8", display: "grid", placeItems: "center", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ color: "#0D7377", fontSize: 14 }}>Loading…</div>
    </div>
  );

  const filtered = q.trim()
    ? data.patients.filter((p) =>
        p.name.toLowerCase().includes(q.toLowerCase()) ||
        p.mrn.toLowerCase().includes(q.toLowerCase()))
    : data.patients;

  return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ background: "#0D7377", padding: "10px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ background: "rgba(255,255,255,0.18)", padding: "4px 10px", borderRadius: 4,
            color: "#fff", fontWeight: 700, fontSize: 14, letterSpacing: "0.04em" }}>SDRC</div>
          <span style={{ color: "#b2dfdb", fontSize: 13 }}>Bone Density &amp; Body Composition Reports</span>
        </div>
        <div style={{ background: "rgba(255,255,255,0.15)", color: "#fff", padding: "5px 12px",
          borderRadius: 5, fontSize: 12, fontWeight: 600, border: "1px solid rgba(255,255,255,0.25)" }}>
          Demo
        </div>
      </div>

      <div style={{ maxWidth: 960, margin: "32px auto", padding: "0 16px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div style={{ fontSize: 13, color: "#6b7280" }}>
            {filtered.length} patient{filtered.length !== 1 ? "s" : ""}
          </div>
          <input
            type="search"
            placeholder="Search name or MRN…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ padding: "7px 12px", borderRadius: 6, border: "1px solid #d1d5db",
              fontSize: 13, width: 240, outline: "none" }}
          />
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#e5eaf0", color: "#374151" }}>
              <th style={th}>Patient</th>
              <th style={th}>MRN</th>
              <th style={th}>Age / Sex</th>
              <th style={th}>Scan Types</th>
              <th style={th}>Last Scan</th>
              <th style={{ ...th, textAlign: "center" }}>Scans</th>
              <th style={th}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p, i) => (
              <tr key={p.mrn} style={{ background: i % 2 === 0 ? "#fff" : "#f8fafc" }}>
                <td style={{ ...td, fontWeight: 600 }}>{p.name}</td>
                <td style={{ ...td, fontFamily: "monospace", fontSize: 12 }}>{p.mrn}</td>
                <td style={{ ...td, color: "#6b7280" }}>{p.gender}, {p.age}y</td>
                <td style={td}>{p.scanTypes.map((t) => <ScanBadge key={t} type={t} />)}</td>
                <td style={td}>{fmtDate(p.lastScan)}</td>
                <td style={{ ...td, textAlign: "center", color: "#6b7280" }}>{p.scanCount}</td>
                <td style={{ ...td, textAlign: "right" }}>
                  <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                    {p.scanTypes.includes("osteo")      && <span style={btn("#0D7377")}>Osteo</span>}
                    {p.scanTypes.includes("total_body") && <span style={btn("#166534")}>Total Body</span>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const th  = { padding: "8px 12px", textAlign: "left", fontWeight: 600, fontSize: 12 };
const td  = { padding: "10px 12px", borderBottom: "1px solid #e5eaf0", color: "#374151", verticalAlign: "middle" };
const btn = (bg) => ({ padding: "4px 10px", borderRadius: 4, fontSize: 11, background: bg,
  color: "#fff", fontWeight: 600, cursor: "default", display: "inline-block" });
