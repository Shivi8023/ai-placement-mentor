import Progress from "../models/Progress.model.js";
import Subject from "../models/Subject.model.js";
import Topic from "../models/Topic.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// @desc    Toggle Topic Completion Status for Logged-in Student
// @route   POST /api/v1/progress/toggle/:topicId
// @access  Private (Student)
const toggleTopicCompletion = asyncHandler(async (req, res) => {
  const { topicId } = req.params;

  const topic = await Topic.findById(topicId);
  if (!topic) {
    throw new ApiError(404, "Topic not found.");
  }

  const existing = await Progress.findOne({
    student: req.user._id,
    topic: topicId,
  });

  if (existing) {
    await existing.deleteOne();
    return res
      .status(200)
      .json(new ApiResponse(200, { completed: false }, "Topic marked as incomplete."));
  }

  await Progress.create({
    student: req.user._id,
    subject: topic.subject,
    topic: topicId,
    isCompleted: true,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, { completed: true }, "Topic marked as completed! 🎉"));
});

// @desc    Get Student's Overall & Subject-Wise Progress Summary
// @route   GET /api/v1/progress/my-summary
// @access  Private (Student)
const getMyProgressSummary = asyncHandler(async (req, res) => {
  const [subjects, allTopics, completedRecords] = await Promise.all([
    Subject.find({ isActive: true }).sort({ order: 1, createdAt: 1 }),
    Topic.find({ isActive: true }).select("_id subject"),
    Progress.find({ student: req.user._id }).select("topic subject"),
  ]);

  const completedTopicIds = completedRecords.map((r) => r.topic.toString());

  const subjectProgress = subjects.map((sub) => {
    const subTopics = allTopics.filter(
      (t) => t.subject.toString() === sub._id.toString()
    );
    const total = subTopics.length;
    const completed = subTopics.filter((t) =>
      completedTopicIds.includes(t._id.toString())
    ).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      subjectId: sub._id,
      name: sub.name,
      description: sub.description,
      totalTopics: total,
      completedTopics: completed,
      percentage,
    };
  });

  const totalTopicsCount = allTopics.length;
  const totalCompletedCount = completedTopicIds.length;
  const overallPercentage =
    totalTopicsCount > 0
      ? Math.round((totalCompletedCount / totalTopicsCount) * 100)
      : 0;

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        overallPercentage,
        totalTopicsCount,
        totalCompletedCount,
        completedTopicIds,
        subjectProgress,
      },
      "Student progress summary fetched."
    )
  );
});

export { getMyProgressSummary, toggleTopicCompletion };
