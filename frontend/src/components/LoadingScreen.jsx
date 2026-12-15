
import { Loader2 } from "lucide-react";

import Logo from "./Logo.jsx";

function LoadingScreen({
  message = "Loading your workspace...",
}) {
  return (
    <div
      role="status"
      className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-6"
    >
      <Logo />

      <Loader2
        size={36}
        className="animate-spin text-primary"
        aria-hidden="true"
      />

      <p className="text-sm text-text-muted">
        {message}
      </p>
    </div>
  );
}

export default LoadingScreen;
