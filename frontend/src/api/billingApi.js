import axios from "./axios";

export const getBillableAdmissions = async () => {
  const response = await axios.get("/bills/admissions");
  return response.data;
};

export const getBills = async (params = {}) => {
  const response = await axios.get("/bills", { params });
  return response.data;
};

export const getBillById = async (id) => {
  const response = await axios.get(`/bills/${id}`);
  return response.data;
};

export const createBill = async (data) => {
  const response = await axios.post("/bills", data);
  return response.data;
};

export const addBillItem = async (id, data) => {
  const response = await axios.post(
    `/bills/${id}/items`,
    data
  );

  return response.data;
};

export const updateDiscount = async (id, discount) => {
  const response = await axios.patch(
    `/bills/${id}/discount`,
    { discount }
  );

  return response.data;
};

export const recordPayment = async (id, data) => {
  const response = await axios.post(
    `/bills/${id}/payments`,
    data
  );

  return response.data;
};