import { useState, useEffect } from "react";

import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  UserRound,
  Pencil,
  Loader2,
  Phone,
  Mail,
  MapPin,
  HeartPulse,
} from "lucide-react";

import useAuth from "../hooks/useAuth.js";

import PatientHistory from "../components/patients/PatientHistory.jsx";

import { getPatientById } from "../api/patientApi.js";

import PatientForm from "../components/patients/PatientForm.jsx";

import calculateAge from "../utils/calculateAge.js";

import getErrorMessage from "../utils/getErrorMessage.js";

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-xs text-text-muted">
        {label}
      </p>

      <p className="mt-1 wrap-break-word text-sm font-medium">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function PatientProfile() {
  const { id } = useParams();

  const { hasRole } = useAuth();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchPatient = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getPatientById(
          id,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setPatient(data.patient);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchPatient();

    return () => controller.abort();
  }, [id, refreshKey]);

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 text-text-muted">
        <Loader2
          size={25}
          className="animate-spin text-primary"
        />
        Loading patient profile...
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="space-y-4">

        <p role="alert" className="text-danger">
          {error || "Patient not found"}
        </p>

        <Link
          to="/patients"
          className="text-sm font-semibold text-primary-dark"
        >
          Back to patients
        </Link>

      </div>
    );
  }

  return (
    <div className="space-y-6">

      <Link
        to="/patients"
        className="inline-flex items-center gap-2 text-sm font-medium text-primary-dark"
      >
        <ArrowLeft size={18} />
        Back to patients
      </Link>

      {/* Patient header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="flex flex-wrap items-center gap-5">

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary-dark">
            <UserRound size={32} />
          </div>

          <div className="min-w-0 flex-1">

            <h1 className="wrap-break-word text-2xl font-bold">
              {patient.name}
            </h1>

            <p className="mt-1 break-all text-sm font-medium text-primary-dark">
              {patient.uhid}
            </p>

            <p className="mt-2 text-sm text-text-muted">
              {calculateAge(patient.dateOfBirth)} years
              {" • "}
              {patient.gender}
              {" • "}
              {patient.bloodGroup}
            </p>

          </div>

          {hasRole("Admin", "Reception") && !editing && (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 rounded-lg bg-primary-dark px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Pencil size={17} />
              Edit patient
            </button>
          )}

        </div>

      </section>

      {/* Edit patient form */}
      {editing && hasRole("Admin", "Reception") && (
        <PatientForm
          key={patient._id}
          patient={patient}
          onClose={() => setEditing(false)}
          onSuccess={() => {
            setEditing(false);
            setRefreshKey((previous) => previous + 1);
          }}
        />
      )}

      {/* Patient information */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* Personal information */}
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">

          <h2 className="flex items-center gap-2 font-semibold">
            <UserRound
              size={20}
              className="text-primary"
            />
            Personal information
          </h2>

          <Detail
            label="Date of birth"
            value={patient.dateOfBirth?.slice(0, 10)}
          />

          <div className="flex items-start gap-3">

            <Phone
              size={18}
              className="mt-1 text-slate-400"
            />

            <Detail
              label="Phone"
              value={patient.phone}
            />

          </div>

          <div className="flex min-w-0 items-start gap-3">

            <Mail
              size={18}
              className="mt-1 shrink-0 text-slate-400"
            />

            <div className="min-w-0">
              <Detail
                label="Email"
                value={patient.email}
              />
            </div>

          </div>

          <div className="flex items-start gap-3">

            <MapPin
              size={18}
              className="mt-1 shrink-0 text-slate-400"
            />

            <Detail
              label="Address"
              value={patient.address}
            />

          </div>

          <Detail
            label="Registered by"
            value={patient.registeredBy?.name}
          />

        </section>

        {/* Medical and emergency information */}
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">

          <h2 className="flex items-center gap-2 font-semibold">
            <HeartPulse
              size={20}
              className="text-primary"
            />
            Medical & emergency information
          </h2>

          <Detail
            label="Known allergies"
            value={patient.allergies}
          />

          <Detail
            label="Medical history"
            value={patient.medicalHistory}
          />

          <Detail
            label="Emergency contact name"
            value={patient.emergencyContact?.name}
          />

          <Detail
            label="Emergency contact phone"
            value={patient.emergencyContact?.phone}
          />

          <Detail
            label="Relationship"
            value={patient.emergencyContact?.relationship}
          />

        </section>

      </div>

      {/* Patient history */}
      <PatientHistory patientId={patient._id} />

    </div>
  );
}

export default PatientProfile;