
import { HeartPulse } from "lucide-react";

function Logo({ light = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-dark text-white">
        <HeartPulse size={28} strokeWidth={2} />
      </div>

      <div>
        <h2
          className={`text-2xl font-bold tracking-tight ${
            light ? "text-white" : "text-secondary"
          }`}
        >
          HIMS
        </h2>

        <p
          className={`text-[10px] font-medium uppercase tracking-wider ${
            light ? "text-teal-100" : "text-text-muted"
          }`}
        >
          Hospital Management
        </p>
      </div>
    </div>
  );
}

export default Logo;
