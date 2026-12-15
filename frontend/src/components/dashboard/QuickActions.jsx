
import { Link } from "react-router-dom";

import {
  UserPlus,
  CalendarPlus,
  Hospital,
  ReceiptIndianRupee,
  ClipboardCheck,
  ClipboardPlus,
  ArrowUpRight,
} from "lucide-react";

import useAuth from "../../hooks/useAuth.js";

import {
  ROLES,
} from "../../utils/permissions.js";

const actions = [
  {
    title: "Register patient",
    description: "Open patient management",
    path: "/patients",
    icon: UserPlus,
    roles: [ROLES.ADMIN, ROLES.RECEPTION],
  },
  {
    title: "Book appointment",
    description: "Open appointment scheduling",
    path: "/appointments",
    icon: CalendarPlus,
    roles: [ROLES.ADMIN, ROLES.RECEPTION],
  },
  {
    title: "New admission",
    description: "Open inpatient admissions",
    path: "/admissions",
    icon: Hospital,
    roles: [ROLES.ADMIN, ROLES.RECEPTION],
  },
  {
    title: "Consultations",
    description: "Open clinical consultations",
    path: "/consultations",
    icon: ClipboardPlus,
    roles: [ROLES.ADMIN, ROLES.DOCTOR],
  },
  {
    title: "Billing & payments",
    description: "Open hospital billing",
    path: "/billing",
    icon: ReceiptIndianRupee,
    roles: [ROLES.ADMIN, ROLES.BILLING],
  },
  {
    title: "Patient discharge",
    description: "Open discharge management",
    path: "/discharge",
    icon: ClipboardCheck,
    roles: [ROLES.ADMIN, ROLES.RECEPTION],
  },
];

function QuickActions() {
  const { hasRole } = useAuth();

  const allowedActions = actions.filter(
    (action) => hasRole(...action.roles)
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

      <h2 className="text-lg font-semibold text-text-primary">
        Quick actions
      </h2>

      <p className="mt-1 text-sm text-text-muted">
        Access frequently used hospital modules.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">

        {allowedActions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.path}
              to={action.path}
              className="group flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-primary hover:bg-teal-50/50"
            >

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary-dark">

                <Icon size={21} />

              </div>

              <div className="min-w-0 flex-1">

                <h3 className="text-sm font-semibold text-text-primary">
                  {action.title}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-text-muted">
                  {action.description}
                </p>

              </div>

              <ArrowUpRight
                size={16}
                className="shrink-0 text-slate-400 group-hover:text-primary"
              />

            </Link>
          );
        })}

      </div>

    </section>
  );
}

export default QuickActions;
