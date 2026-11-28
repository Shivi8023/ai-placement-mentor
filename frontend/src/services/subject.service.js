import api from "./api";

export const getAllSubjectsAPI = async () => {
  const res = await api.get("/subjects");
  return res.data;
};

export const getSubjectBySlugAPI = async (slug) => {
  const res = await api.get(`/subjects/${slug}`);
  return res.data;
};

export const createSubjectAPI = async (data) => {
  const res = await api.post("/subjects", data);
  return res.data;
};

export const updateSubjectAPI = async (id, data) => {
  const res = await api.patch(`/subjects/${id}`, data);
  return res.data;
};

export const deleteSubjectAPI = async (id) => {
  const res = await api.delete(`/subjects/${id}`);
  return res.data;
};

export const getTopicsBySubjectAPI = async (subjectId) => {
  const res = await api.get(`/topics?subjectId=${subjectId}`);
  return res.data;
};

export const createTopicAPI = async (data) => {
  const res = await api.post("/topics", data);
  return res.data;
};

export const deleteTopicAPI = async (id) => {
  const res = await api.delete(`/topics/${id}`);
  return res.data;
};