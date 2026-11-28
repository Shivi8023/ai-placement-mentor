import Content from "../models/Content.model.js";
import Topic from "../models/Topic.model.js";
import { uploadOnCloudinary } from "../services/cloudinary.service.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Helper: YouTube URL se video ID nikal kar thumbnail auto-generate karna
const extractYouTubeThumbnail = (url) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url?.match(regExp);
  const videoId = match && match[2].length === 11 ? match[2] : null;
  return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : "";
};

// @desc    Creator submits new content (always starts as 'pending')
// @route   POST /api/v1/content
// @access  Private (Creator / Admin)
const createContent = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    type,
    subjectId,
    topicId,
    difficulty,
    mediaUrl,
    durationSeconds,
    notesBody,
    codeExample,
    question,
    answer,
    explanation,
    commonMistakes,
  } = req.body;

  if (!title || !type || !subjectId || !topicId) {
    throw new ApiError(400, "Title, content type, subject, and topic are required.");
  }

  // Verify topic belongs to subject
  const topicDoc = await Topic.findOne({ _id: topicId, subject: subjectId });
  if (!topicDoc) {
    throw new ApiError(400, "Selected topic does not belong to the selected subject.");
  }

  let finalMediaUrl = mediaUrl || "";
  let finalThumbnailUrl = "";
  let finalDuration = Number(durationSeconds) || 0;

  // Type-specific validations & uploads
  if (type === "short_video") {
    const videoFile = req.files?.video?.[0];
    const thumbFile = req.files?.thumbnail?.[0];

    if (!videoFile && !finalMediaUrl) {
      throw new ApiError(400, "Please upload a short video file.");
    }

    if (videoFile) {
      const uploadedVideo = await uploadOnCloudinary(videoFile.path, "placement_mentor/videos");
      finalMediaUrl = uploadedVideo.url;
      if (!finalDuration && uploadedVideo.duration) {
        finalDuration = uploadedVideo.duration;
      }
    }

    if (thumbFile) {
      const uploadedThumb = await uploadOnCloudinary(thumbFile.path, "placement_mentor/thumbnails");
      finalThumbnailUrl = uploadedThumb.url;
    }
  } else if (type === "long_video") {
    if (!finalMediaUrl) {
      throw new ApiError(400, "YouTube video URL is required.");
    }
    finalThumbnailUrl = extractYouTubeThumbnail(finalMediaUrl);
  } else if (type === "notes") {
    if (!notesBody) {
      throw new ApiError(400, "Learning notes content is required.");
    }
  } else if (type === "interview_question") {
    if (!question || !answer) {
      throw new ApiError(400, "Both interview question and answer are required.");
    }
  }

  // Note: Admin agar khud add kare toh direct approved, creator kare toh hamesha 'pending'
  const initialStatus = req.user.role === "admin" ? "approved" : "pending";

  const content = await Content.create({
    title: title.trim(),
    description: description?.trim() || "",
    type,
    subject: subjectId,
    topic: topicId,
    creator: req.user._id,
    difficulty: difficulty || "Medium",
    mediaUrl: finalMediaUrl,
    thumbnailUrl: finalThumbnailUrl,
    durationSeconds: finalDuration,
    contentData: {
      notesBody: notesBody || "",
      codeExample: codeExample || "",
      question: question || "",
      answer: answer || "",
      explanation: explanation || "",
      commonMistakes: commonMistakes || "",
    },
    approvalStatus: initialStatus,
    ...(initialStatus === "approved" && { publishedAt: new Date() }),
  });

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        content,
        initialStatus === "pending"
          ? "Content submitted successfully! Waiting for admin approval."
          : "Content published successfully!"
      )
    );
});

// @desc    Get Creator's own submissions
// @route   GET /api/v1/content/my-submissions
// @access  Private (Creator / Admin)
const getMySubmissions = asyncHandler(async (req, res) => {
  const submissions = await Content.find({ creator: req.user._id })
    .populate("subject", "name")
    .populate("topic", "title")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, submissions, "Your submissions fetched successfully."));
});

// @desc    Get all content for Admin Moderation (with status filter)
// @route   GET /api/v1/content/admin/all?status=pending
// @access  Private (Admin Only)
const getAllContentForAdmin = asyncHandler(async (req, res) => {
  const { status, type } = req.query;
  const filter = {};
  if (status && status !== "all") filter.approvalStatus = status;
  if (type && type !== "all") filter.type = type;

  const items = await Content.find(filter)
    .populate("subject", "name")
    .populate("topic", "title")
    .populate("creator", "name email")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, items, "Content list fetched for moderation."));
});

// @desc    Admin Approves or Rejects content
// @route   PATCH /api/v1/content/:id/review
// @access  Private (Admin Only)
const reviewContent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, rejectionReason } = req.body;

  if (!["approved", "rejected"].includes(status)) {
    throw new ApiError(400, "Status must be either 'approved' or 'rejected'.");
  }

  if (status === "rejected" && !rejectionReason?.trim()) {
    throw new ApiError(400, "Please provide a clear rejection reason for the creator.");
  }

  const content = await Content.findById(id);
  if (!content) {
    throw new ApiError(404, "Content not found.");
  }

  content.approvalStatus = status;
  if (status === "approved") {
    content.rejectionReason = "";
    content.publishedAt = new Date();
  } else {
    content.rejectionReason = rejectionReason.trim();
  }

  await content.save();

  return res
    .status(200)
    .json(new ApiResponse(200, content, `Content marked as ${status}.`));
});

// @desc    Delete content (Creator can delete own pending/rejected; Admin can delete any)
// @route   DELETE /api/v1/content/:id
// @access  Private
const deleteContent = asyncHandler(async (req, res) => {
  const content = await Content.findById(req.params.id);
  if (!content) {
    throw new ApiError(404, "Content not found.");
  }

  const isOwner = content.creator.toString() === req.user._id.toString();
  if (req.user.role !== "admin" && !isOwner) {
    throw new ApiError(403, "You are not authorized to delete this content.");
  }

  await content.deleteOne();
  return res.status(200).json(new ApiResponse(200, null, "Content deleted successfully."));
});

// @desc    Get Approved Topic Learning Materials (For Student Topic Page)
// @route   GET /api/v1/content/topic/:topicId
// @access  Private
const getApprovedTopicContent = asyncHandler(async (req, res) => {
  const { topicId } = req.params;
  const { difficulty, sort } = req.query;

  const baseFilter = {
    topic: topicId,
    approvalStatus: "approved",
  };

  if (difficulty && difficulty !== "All") {
    baseFilter.difficulty = difficulty;
  }

  let videoSort = { createdAt: -1 }; // Latest default
  if (sort === "popular") videoSort = { views: -1 };
  if (sort === "shortest") videoSort = { durationSeconds: 1 };

  const [shortVideos, notes, interviewQuestions, longVideos] = await Promise.all([
    Content.find({ ...baseFilter, type: "short_video" })
      .populate("creator", "name")
      .sort(videoSort),
    Content.find({ topic: topicId, approvalStatus: "approved", type: "notes" })
      .populate("creator", "name")
      .sort({ createdAt: 1 }),
    Content.find({ ...baseFilter, type: "interview_question" })
      .populate("creator", "name")
      .sort({ createdAt: -1 }),
    Content.find({ topic: topicId, approvalStatus: "approved", type: "long_video" })
      .populate("creator", "name")
      .sort({ createdAt: -1 }),
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      { shortVideos, notes, interviewQuestions, longVideos },
      "Topic learning materials fetched successfully."
    )
  );
});

export {
          createContent, deleteContent, getAllContentForAdmin, getApprovedTopicContent, getMySubmissions, reviewContent
};
