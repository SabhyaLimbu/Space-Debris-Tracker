function Metric({ title, value, danger, success }) {
  return (
    <div className="bg-card p-6 rounded-xl text-center">
      <p className="text-sm text-slate-400">{title}</p>
      <h2
        className={`text-3xl font-bold mt-2
        ${danger && "text-red-400"}
        ${success && "text-emerald-400"}
        `}
      >
        {value}
      </h2>
    </div>
  );
}
