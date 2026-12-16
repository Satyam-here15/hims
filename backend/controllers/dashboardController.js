import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";
import Admission from "../models/Admission.js";
import Bed from "../models/Bed.js";
import Bill from "../models/Bill.js";
import Doctor from "../models/Doctor.js";

export const getDashboard = async (req, res, next) => {
  try {
    const role = req.user.role;

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const canViewPatients = [
      "Admin", "Reception", "Doctor"
    ].includes(role);

    const canViewBeds = [
      "Admin", "Reception"
    ].includes(role);

    const canViewBilling = [
      "Admin", "Billing"
    ].includes(role);

    const appointmentFilter = { date: today };

    const admissionFilter = {
      status: "Admitted",
    };

    if (role === "Doctor") {
      const doctor = await Doctor.findOne({
        user: req.user._id,
        active: true,
      });

      appointmentFilter.doctor = doctor?._id || null;
      admissionFilter.doctor = doctor?._id || null;
    }

    const [
      totalPatients,
      todayAppointments,
      occupiedBeds,
      availableBeds,
      cleaningBeds,
      maintenanceBeds,
      activeAdmissions,
      dues,
      appointments,
    ] = await Promise.all([
      canViewPatients
        ? Patient.countDocuments()
        : null,

      canViewPatients
        ? Appointment.countDocuments(appointmentFilter)
        : null,

      canViewBeds
        ? Bed.countDocuments({ status: "Occupied" })
        : null,

      canViewBeds
        ? Bed.countDocuments({ status: "Available" })
        : null,

      canViewBeds
        ? Bed.countDocuments({ status: "Cleaning" })
        : null,

      canViewBeds
        ? Bed.countDocuments({ status: "Maintenance" })
        : null,

      canViewPatients
        ? Admission.countDocuments(admissionFilter)
        : null,

      canViewBilling
        ? Bill.aggregate([
            { $match: { balance: { $gt: 0 } } },
            {
              $group: {
                _id: null,
                total: { $sum: "$balance" },
              },
            },
          ])
        : [],

      canViewPatients
        ? Appointment.find(appointmentFilter)
            .populate("patient", "name uhid")
            .populate("doctor", "name")
            .sort({ startTime: 1 })
            .limit(10)
            .lean()
        : [],
    ]);

    res.json({
      success: true,

      stats: {
        totalPatients,
        todayAppointments,
        occupiedBeds,
        availableBeds,
        activeAdmissions,
        pendingDues: canViewBilling
          ? dues[0]?.total || 0
          : null,
      },

      beds: canViewBeds
        ? {
            occupied: occupiedBeds,
            available: availableBeds,
            cleaning: cleaningBeds,
            maintenance: maintenanceBeds,
          }
        : null,

      appointments: appointments.map((appointment) => ({
        _id: appointment._id,
        patientName: appointment.patient?.name || "-",
        doctorName: appointment.doctor?.name || "-",
        time: appointment.startTime,
        status: appointment.status,
      })),
    });
  } catch (error) {
    next(error);
  }
};