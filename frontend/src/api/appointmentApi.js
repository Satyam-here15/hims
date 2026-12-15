import api from "./axios.js";

export async function getAppointments(params = {}, signal) {
  const response = await api.get("/appointments", {
    params,
    signal,
  });

  return response.data;
}

export async function getAvailableSlots(doctor, date, signal) {
  const response = await api.get("/appointments/slots", {
    params: { doctor, date },
    signal,
  });

  return response.data;
}

export async function createAppointment(data) {
  const response = await api.post("/appointments", data);

  return response.data;
}

export async function updateAppointmentStatus(id, status) {
  const response = await api.patch(
    `/appointments/${id}/status`,
    { status }
  );

  return response.data;
}