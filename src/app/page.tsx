"use client";
import { useState } from "react";
function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-white mt-7 mb-3">{trimmed.replace("## ","")}</h2>;
    if (trimmed.startsWith("### ")) return <h3 key={i} className="text-base font-bold text-amber-300 mt-4 mb-2">{trimmed.replace("### ","")}</h3>;
    if (trimmed.startsWith("- ")) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1 list-disc">{trimmed.replace("- ","")}</li>;
    if (/^\d+\.\s/.test(trimmed)) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1">{trimmed.replace(/^\d+\.\s/,"")}</li>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
  });
}
export default function Home() {
  const [services, setServices] = useState("");
  const [criticality, setCriticality] = useState("");
  const [rto, setRto] = useState("");
  const [rpo, setRpo] = useState("");
  const [tools, setTools] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const generate = async () => {
    if (!services.trim()) { setError("Service details are required."); return; }
    setLoading(true); setError(""); setResult(""); setDone(false);
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ services, criticality, rto, rpo, tools }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Generation failed."); return; }
      setResult(data.result); setDone(true);
    } catch { setError("Failed to connect."); } finally { setLoading(false); }
  };
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur"><div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3"><span className="text-3xl">💾</span><div><h1 className="text-xl font-bold text-white">Backup & Recovery Strategy Generator</h1><p className="text-xs text-slate-400">DR · RTO · RPO · DeepSeek</p></div></div></header>
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="text-center"><h2 className="text-3xl font-extrabold text-white">Generate Backup Strategies 💾</h2><p className="text-slate-400 text-sm max-w-md mx-auto mt-1">Describe infrastructure and requirements → get comprehensive backup and DR strategies.</p></div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-5">
          <div><label className="text-white font-semibold text-sm block mb-2">🛠️ Services & Components *</label><textarea value={services} onChange={(e) => setServices(e.target.value)} rows={5} placeholder={"PostgreSQL 12 (500GB) - customer data\nRedis (50GB) - session cache\nS3 bucket (2TB) - user uploads\nKubernetes cluster - 10 microservices"} className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none" /></div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="text-white font-semibold text-sm block mb-2">🔴 RTO Target</label><input value={rto} onChange={(e) => setRto(e.target.value)} placeholder="e.g. 4 hours" className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400" /></div>
            <div><label className="text-white font-semibold text-sm block mb-2">🟡 RPO Target</label><input value={rpo} onChange={(e) => setRpo(e.target.value)} placeholder="e.g. 1 hour" className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400" /></div>
            <div><label className="text-white font-semibold text-sm block mb-2">📦 Current Tools</label><input value={tools} onChange={(e) => setTools(e.target.value)} placeholder="e.g. BorgBase, Restic" className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400" /></div>
          </div>
          <div><label className="text-white font-semibold text-sm block mb-2">⚡ Criticality Level</label><textarea value={criticality} onChange={(e) => setCriticality(e.target.value)} rows={2} placeholder="e.g. PostgreSQL: critical (P0), S3: high (P1), Redis: medium (P2)" className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none" /></div>
          {error && <div className="bg-red-900/30 border border-red-500/30 rounded-xl px-4 py-3 text-red-300 text-sm">{error}</div>}
          <button onClick={generate} disabled={loading} className="w-full bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 disabled:from-slate-600 disabled:to-slate-600 text-white font-bold py-3 rounded-xl transition-all">{loading ? "Generating..." : "Generate Backup Strategy 💾"}</button>
        </div>
        {done && result && <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4"><div className="flex items-center justify-between"><h3 className="text-white font-bold text-lg">📄 Backup & DR Strategy</h3><button onClick={() => navigator.clipboard.writeText(result)} className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-4 py-2 rounded-lg text-sm transition-all">Copy 📋</button></div><div className="space-y-1">{renderMarkdown(result)}</div></div>}
      </div>
    </main>
  );
}
