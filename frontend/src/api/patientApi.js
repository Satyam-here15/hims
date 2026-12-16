import api from "./axios.js";

export const getPatients = async (params = {}, signal) => {
  const response = await api.get("/patients", {
    params,
    signal,
  });

  return response.data;
};

export const getPatientById = async (id, signal) => {
  const response = await api.get(`/patients/${id}`, {
    signal,
  });

  return response.data;
};

export const createPatient = async (patientData) => {
  const response = await api.post(
    "/patients",
    patientData
  );

  return response.data;
};

export const updatePatient = async (id, patientData) => {
  const response = await api.patch(
    `/patients/${id}`,
    patientData
  );

  return response.data;
};

export const getPatientHistory = async (id, signal) => {
  const response = await api.get(
    `/patients/${id}/history`,
    { signal }
  );

  return response.data;
};