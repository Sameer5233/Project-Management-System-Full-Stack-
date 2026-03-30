import api from "../../services/axios";

export const fetchProjectsAPI = async () => {
  const res = await api.get("projects/");
  return res.data;
};

export const createProjectAPI = async (data) => {
  const res = await api.post("projects/", data);
  return res.data;
};

// 🔹 EDIT PROJECT
export const updateProjectAPI = async ({ id, data }) => {
  const res = await api.patch(`projects/${id}/`, data);
  return res.data;
};

// 🔹 DELETE PROJECT
export const deleteProjectAPI = async (id) => {
  await api.delete(`projects/${id}/`);
  return id;
};
