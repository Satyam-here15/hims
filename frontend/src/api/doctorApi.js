
import api from "./axios.js";

// Retrieve doctors with search, filters and pagination
export const getDoctors = async (
  params = {},
  signal
) => {
  const response = await api.get("/doctors", {
    params,
    signal,
  });

  return response.data;
};

// Retrieve a specific doctor profile
export const getDoctorById = async (
  id,
  signal
) => {
  const response = await api.get(
    `/doctors/${id}`,
    {
      signal,
    }
  );

  return response.data;
};

// Register a new doctor
export const createDoctor = async (
  doctorData
) => {
  const response = await api.post(
    "/doctors",
    doctorData
  );

  return response.data;
};

// Update an existing doctor
export const updateDoctor = async (
  id,
  doctorData
) => {
  const response = await api.patch(
    `/doctors/${id}`,
    doctorData
  );

  return response.data;
};

// Retrieve eligible doctor login accounts
export const getDoctorUsers = async (
  signal
) => {
  const response = await api.get(
    "/doctors/available-users",
    {
      signal,
    }
  );

  return response.data;
};
