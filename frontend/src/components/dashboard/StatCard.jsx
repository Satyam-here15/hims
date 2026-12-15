
const colorStyles = {
  teal: "bg-teal-50 text-teal-700",
  blue: "bg-blue-50 text-blue-600",
  amber: "bg-amber-50 text-amber-600",
  green: "bg-green-50 text-green-600",
  purple: "bg-purple-50 text-purple-600",
  red: "bg-red-50 text-red-600",
};

function StatCard({
  title,
  value,
  icon: Icon,
  color = "teal",
  description = "Awaiting data",
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">

      <div className="flex items-start justify-between gap-3">

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
            colorStyles[color] || colorStyles.teal
          }`}
        >
          <Icon size={24} strokeWidth={1.8} />
        </div>

      </div>

      <p className="mt-5 text-sm font-medium text-text-muted">
        {title}
      </p>

      <h3 className="mt-2 break-words text-3xl font-bold tracking-tight text-text-primary">
        {value ?? "—"}
      </h3>

      <p className="mt-2 text-xs text-text-muted">
        {description}
      </p>

    </article>
  );
}

export default StatCard;
