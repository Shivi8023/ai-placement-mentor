import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const callGeminiModel = async (apiKey, modelName, promptText) => {
  const apiUrl =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    modelName +
    ":generateContent?key=" +
    apiKey;

  const apiRes = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: promptText }],
        },
      ],
    }),
  });

  const data = await apiRes.json();

  if (apiRes.ok && data?.candidates?.[0]?.content?.parts?.[0]?.text) {
    return { ok: true, text: data.candidates[0].content.parts[0].text };
  }

  return { ok: false, status: apiRes.status, data };
};

const chatWithPlacementMentor = asyncHandler(async (req, res) => {
  const { message, mode = "doubt_solver", topicContext = "" } = req.body;

  if (!message || !message.trim()) {
    throw new ApiError(400, "Please enter a question or message.");
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    throw new ApiError(500, "GEMINI_API_KEY is missing in backend .env file.");
  }

  let modeInstruction =
    "Keep answers clear, structured with bullet points, and directly useful for technical interviews.";
  if (mode === "mock_interview") {
    modeInstruction =
      "Act as a technical interviewer. Ask 1 clear interview question or evaluate the student's answer concisely and ask the next question.";
  } else if (mode === "roadmap") {
    modeInstruction =
      "Act as a placement strategist. Generate a structured week-by-week preparation roadmap.";
  }

  const fullPrompt =
    "You are an expert AI Placement Mentor helping engineering students prepare for software engineering placements (DSA, DBMS, OS, OOPs, System Design, and Technical Interviews). Mode: " +
    mode +
    ". Topic Context: " +
    (topicContext || "General Placement Prep") +
    ". " +
    modeInstruction +
    "\n\nStudent Message: " +
    message;

  const models = [
    "gemini-3.5-flash",
    "gemini-3.8-flash",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest",
  ];

  let replyText = "";

  for (const modelName of models) {
    try {
      const result = await callGeminiModel(apiKey, modelName, fullPrompt);
      if (result.ok) {
        replyText = result.text;
        console.log("✅ Live Reply from:", modelName);
        break;
      } else {
        console.warn("⚠️ " + modelName + " busy/skipped (" + result.status + ")");
      }
    } catch (err) {
      console.warn("⚠️ " + modelName + " error:", err.message);
    }
  }

  if (!replyText) {
    throw new ApiError(
      503,
      "All Gemini models are currently experiencing high traffic. Please try again in a few seconds."
    );
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        reply: replyText,
        mode: mode,
        timestamp: new Date().toISOString(),
      },
      "AI Mentor response generated."
    )
  );
});

export { chatWithPlacementMentor };
