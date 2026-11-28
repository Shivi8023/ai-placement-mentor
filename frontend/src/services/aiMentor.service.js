import api from "./api";

export const askAIMentorAPI = async ({
  message,
  mode,
  topicContext,
  history = [],
}) => {
  const res = await api.post("/ai-mentor/chat", {
    message,
    mode,
    topicContext,
    history,
  });
  return res.data;
};