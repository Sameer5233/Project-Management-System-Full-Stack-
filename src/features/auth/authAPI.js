import api from "../../services/axios";

export const loginAPI = async (credentials) => {
  const response = await api.post("token/", credentials);
  return response.data;
};

export const registerAPI = async (userData) => {
  const response = await api.post("register/", userData);
  return response.data;
};
