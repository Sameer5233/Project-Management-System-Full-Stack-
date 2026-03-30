import api from "../../services/axios";

export const fetchTasksAPI = async ({
  projectId,
  status,
  page,
  limit,
  view, // 🔥 NEW (board | list)
}) => {
  const params = {
    view, // backend decides pagination based on this
  };

  // status filter only when needed
  if (status && status !== "all") {
    params.status = status;
  }

  // pagination ONLY for list view
  if (view === "list") {
    params.page = page;
    params.limit = limit;
  }

  const res = await api.get(
    `projects/${projectId}/tasks/`,
    { params }
  );

  return res.data;
};

export const createTaskAPI = async ({ projectId, data }) => {
  const res = await api.post(
    `projects/${projectId}/tasks/`,
    data
  );
  return res.data;
};

export const updateTaskAPI = async ({ projectId, taskId, data }) => {
  const res = await api.patch(
    `projects/${projectId}/tasks/${taskId}/`,
    data
  );
  return res.data;
};

export const deleteTaskAPI = async ({ projectId, taskId }) => {
  await api.delete(
    `projects/${projectId}/tasks/${taskId}/`
  );
  return taskId;
};
