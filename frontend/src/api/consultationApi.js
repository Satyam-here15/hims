import axios from "./axios";

export const getConsultations = async (signal) => {
  const response = await axios.get("/consultations", { signal });
  return response.data;
};

export const createConsultation = async (data) => {
  const response = await axios.post("/consultations", data);
  return response.data;
};