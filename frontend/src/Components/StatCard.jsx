function Stat({ title, value, sub }) {
  return (
    <div className="bg-card rounded-xl p-4 text-center">
      <p className="text-xs text-slate-400">{title}</p>
      <h3 className="text-2xl font-bold text-neon">{value}</h3>
      {sub && <span className="text-xs text-emerald-400">{sub}</span>}
    </div>
  );
}
