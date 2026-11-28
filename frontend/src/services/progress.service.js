import api from "./api";

export const getMyProgressSummaryAPI = async () => {
  const res = await api.get("/progress/my-summary");
  return res.data;
};

export const toggleTopicCompletionAPI = async (topicId) => {
  const res = await api.post(`/progress/toggle/${topicId}`);
  return res.data;
};