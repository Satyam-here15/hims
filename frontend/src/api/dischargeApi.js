import axios from "./axios";

export const getDischargeCandidates = async () => {
  const response = await axios.get(
    "/discharges/candidates"
  );

  return response.data;
};

export const getDischarges = async () => {
  const response = await axios.get("/discharges");
  return response.data;
};

export const createDischarge = async (data) => {
  const response = await axios.post(
    "/discharges",
    data
  );

  return response.data;
};