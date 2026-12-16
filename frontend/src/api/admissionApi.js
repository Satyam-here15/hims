import axios from "./axios";

export const getAdmissions = async (params = {}) => {
  const response = await axios.get("/admissions", {
    params,
  });

  return response.data;
};

export const createAdmission = async (data) => {
  const response = await axios.post("/admissions", data);
  return response.data;
};