import QuizAttempt from "../models/QuizAttempt.model.js";
import QuizQuestion from "../models/QuizQuestion.model.js";
import Topic from "../models/Topic.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// @desc    Create a new Quiz Question (Creator -> Pending, Admin -> Approved)
// @route   POST /api/v1/quiz/questions
// @access  Private (Creator, Admin)
const createQuizQuestion = asyncHandler(async (req, res) => {
  const { subjectId, topicId, questionText, options, correctOptionIndex, explanation, difficulty } = req.body;

  if (!subjectId || !topicId || !questionText || !options || correctOptionIndex === undefined) {
    throw new ApiError(400, "All required quiz fields must be provided.");
  }

  const topic = await Topic.findById(topicId);
  if (!topic) throw new ApiError(404, "Topic not found.");

  const status = req.user.role === "admin" ? "approved" : "pending";

  const quizQ = await QuizQuestion.create({
    subject: subjectId,
    topic: topicId,
    creator: req.user._id,
    questionText,
    options,
    correctOptionIndex: Number(correctOptionIndex),
    explanation: explanation || "",
    difficulty: difficulty || "Medium",
    approvalStatus: status,
  });

  return res.status(201).json(
    new ApiResponse(
      201,
      quizQ,
      status === "approved"
        ? "Quiz question published!"
        : "Quiz question submitted for Admin approval."
    )
  );
});

// @desc    Get Approved Quiz Questions for a Topic (Hides correctOptionIndex before submission)
// @route   GET /api/v1/quiz/topic/:topicId
// @access  Private (Student, Creator, Admin)
const getTopicQuiz = asyncHandler(async (req, res) => {
  const { topicId } = req.params;

  const questions = await QuizQuestion.find({
    topic: topicId,
    approvalStatus: "approved",
  }).select("-correctOptionIndex -explanation");

  const bestAttempt = await QuizAttempt.findOne({
    student: req.user._id,
    topic: topicId,
  }).sort({ percentage: -1 });

  return res.status(200).json(
    new ApiResponse(
      200,
      { questions, bestAttempt },
      "Topic quiz loaded successfully."
    )
  );
});

// @desc    Submit Quiz Answers & Evaluate Score
// @route   POST /api/v1/quiz/submit/:topicId
// @access  Private (Student)
const submitTopicQuiz = asyncHandler(async (req, res) => {
  const { topicId } = req.params;
  const { answers } = req.body; // Object: { questionId: selectedOptionIndex }

  if (!answers || typeof answers !== "object") {
    throw new ApiError(400, "Quiz answers are required.");
  }

  const questions = await QuizQuestion.find({
    topic: topicId,
    approvalStatus: "approved",
  });

  if (questions.length === 0) {
    throw new ApiError(404, "No approved quiz questions found for this topic.");
  }

  let score = 0;
  const results = questions.map((q) => {
    const selectedIndex = answers[q._id.toString()];
    const isCorrect = Number(selectedIndex) === q.correctOptionIndex;
    if (isCorrect) score++;

    return {
      questionId: q._id,
      questionText: q.questionText,
      options: q.options,
      selectedIndex: selectedIndex !== undefined ? Number(selectedIndex) : null,
      correctOptionIndex: q.correctOptionIndex,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const totalQuestions = questions.length;
  const percentage = Math.round((score / totalQuestions) * 100);

  const attempt = await QuizAttempt.create({
    student: req.user._id,
    topic: topicId,
    score,
    totalQuestions,
    percentage,
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      { score, totalQuestions, percentage, results, attempt },
      "Quiz evaluated successfully!"
    )
  );
});

// @desc    Admin: Get Pending Quiz Questions & Approve/Reject
// @route   GET /api/v1/quiz/admin/all
// @access  Private (Admin)
const getAllQuizForAdmin = asyncHandler(async (req, res) => {
  const { status = "pending" } = req.query;
  const questions = await QuizQuestion.find({ approvalStatus: status })
    .populate("subject", "name")
    .populate("topic", "title")
    .populate("creator", "name email")
    .sort({ createdAt: -1 });

  return res.status(200).json(new ApiResponse(200, questions, "Admin quiz list fetched."));
});

const reviewQuizQuestion = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!["approved", "rejected"].includes(status)) {
    throw new ApiError(400, "Invalid approval status.");
  }
  const updated = await QuizQuestion.findByIdAndUpdate(
    id,
    { approvalStatus: status },
    { new: true }
  );
  if (!updated) throw new ApiError(404, "Quiz question not found.");
  return res.status(200).json(new ApiResponse(200, updated, `Quiz question ${status}.`));
});

export {
          createQuizQuestion, getAllQuizForAdmin, getTopicQuiz, reviewQuizQuestion, submitTopicQuiz
};
