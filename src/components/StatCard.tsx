export function StatCard({
  label,
  value,
  note,
  tone = "bg-white",
  className = "",
}: {
  label: string;
  value: string;
  note?: string;
  tone?: string;
  className?: string;
}) {
  return (
    <div
      className={`border-[3px] border-ink px-3 py-2.5 shadow-[5px_5px_0_#111] ${tone} ${className}`}
    >
      <p className="nb-label text-[10px]">{label}</p>
      <p className="mt-1 break-words font-mono text-xl font-bold leading-none sm:text-2xl">{value}</p>
      {note ? <p className="mt-1 font-mono text-[10px] text-neutral-700">{note}</p> : null}
    </div>
  );
}
