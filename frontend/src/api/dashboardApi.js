import axios from "./axios";

export const getDashboard = async (signal) => {
  const response = await axios.get("/dashboard", {
    signal,
  });

  return response.data;
};