
import {
  LayoutDashboard,
  UsersRound,
  Stethoscope,
  CalendarDays,
  ClipboardPlus,
  BedDouble,
  Hospital,
  ReceiptIndianRupee,
  ClipboardCheck,
  ChartNoAxesCombined,
} from "lucide-react";

import { PERMISSIONS } from "./permissions.js";

export const NAVIGATION_ITEMS = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    roles: PERMISSIONS.DASHBOARD,
  },
  {
    name: "Patients",
    path: "/patients",
    icon: UsersRound,
    roles: PERMISSIONS.PATIENTS,
  },
  {
    name: "Doctors",
    path: "/doctors",
    icon: Stethoscope,
    roles: PERMISSIONS.DOCTORS,
  },
  {
    name: "Appointments",
    path: "/appointments",
    icon: CalendarDays,
    roles: PERMISSIONS.APPOINTMENTS,
  },
  {
    name: "Consultations",
    path: "/consultations",
    icon: ClipboardPlus,
    roles: PERMISSIONS.CONSULTATIONS,
  },
  {
    name: "Wards & Beds",
    path: "/beds",
    icon: BedDouble,
    roles: PERMISSIONS.BEDS,
  },
  {
    name: "Admissions",
    path: "/admissions",
    icon: Hospital,
    roles: PERMISSIONS.ADMISSIONS,
  },
  {
    name: "Billing",
    path: "/billing",
    icon: ReceiptIndianRupee,
    roles: PERMISSIONS.BILLING,
  },
  {
    name: "Discharge",
    path: "/discharge",
    icon: ClipboardCheck,
    roles: PERMISSIONS.DISCHARGE,
  },
  {
    name: "Reports",
    path: "/reports",
    icon: ChartNoAxesCombined,
    roles: PERMISSIONS.REPORTS,
  },
];
