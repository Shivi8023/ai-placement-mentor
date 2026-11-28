import api from "./api";

export const getTopicQuizAPI = async (topicId) => {
  const res = await api.get(`/quiz/topic/${topicId}`);
  return res.data;
};

export const submitTopicQuizAPI = async (topicId, answers) => {
  const res = await api.post(`/quiz/submit/${topicId}`, { answers });
  return res.data;
};

export const createQuizQuestionAPI = async (payload) => {
  const res = await api.post("/quiz/questions", payload);
  return res.data;
};


export const getAllQuizForAdminAPI = async (status = "pending") => {
  const res = await api.get(`/quiz/admin/all?status=${status}`);
  return res.data;
};

export const reviewQuizQuestionAPI = async (id, status) => {
  const res = await api.patch(`/quiz/admin/review/${id}`, { status });
  return res.data;
};