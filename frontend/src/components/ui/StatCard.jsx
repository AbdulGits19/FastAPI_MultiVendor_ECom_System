// src/components/ui/StatCard.jsx
export default function StatCard({ label, value, delta, tone = "slate" }) {
  const tones = {
    slate: "bg-slate-950 text-white",
    orange: "bg-orange-500 text-white",
    emerald: "bg-emerald-500 text-white",
    indigo: "bg-indigo-500 text-white",
    rose: "bg-rose-500 text-white",
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`inline-flex rounded-2xl px-3 py-1 text-xs font-semibold ${tones[tone]}`}>
        {delta}
      </div>
      <div className="mt-4 text-sm text-slate-500">{label}</div>
      <div className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">{value}</div>
    </div>
  );
}