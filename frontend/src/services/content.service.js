import api from "./api";

// Create content (supports FormData for video/thumbnail upload)
export const createContentAPI = async (formData) => {
  const res = await api.post("/content", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const getMySubmissionsAPI = async () => {
  const res = await api.get("/content/my-submissions");
  return res.data;
};

export const getAllContentForAdminAPI = async (status = "pending") => {
  const res = await api.get(`/content/admin/all?status=${status}`);
  return res.data;
};

export const reviewContentAPI = async (id, payload) => {
  const res = await api.patch(`/content/${id}/review`, payload);
  return res.data;
};

export const deleteContentAPI = async (id) => {
  const res = await api.delete(`/content/${id}`);
  return res.data;
};

export const getApprovedTopicContentAPI = async (topicId, params = {}) => {
  const res = await api.get(`/content/topic/${topicId}`, { params });
  return res.data;
};