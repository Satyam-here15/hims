import axios from "./axios";

export const getBeds = async (params = {}) => {
  const response = await axios.get("/beds", { params });
  return response.data;
};

export const createBed = async (data) => {
  const response = await axios.post("/beds", data);
  return response.data;
};

export const updateBedStatus = async (id, status) => {
  const response = await axios.patch(
    `/beds/${id}/status`,
    { status }
  );

  return response.data;
};