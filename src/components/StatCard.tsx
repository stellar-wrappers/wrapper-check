export function StatCard({
  label,
  value,
  note,
  tone = "bg-white",
}: {
  label: string;
  value: string;
  note?: string;
  tone?: string;
}) {
  return (
    <div className={`border-[3px] border-ink px-3 py-2.5 shadow-[5px_5px_0_#111] ${tone}`}>
      <p className="nb-label text-[10px]">{label}</p>
      <p className="mt-1 font-mono text-2xl font-bold leading-none">{value}</p>
      {note ? <p className="mt-1 font-mono text-[10px] text-neutral-700">{note}</p> : null}
    </div>
  );
}
