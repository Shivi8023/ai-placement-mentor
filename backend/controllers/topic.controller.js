import Subject from "../models/Subject.model.js";
import Topic from "../models/Topic.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// @desc    Get topics (optionally filtered by subjectId)
// @route   GET /api/v1/topics?subjectId=xxx
// @access  Private
const getTopics = asyncHandler(async (req, res) => {
  const { subjectId } = req.query;

  const filter = {};
  if (subjectId) filter.subject = subjectId;
  if (req.user.role !== "admin") filter.isActive = true;

  const topics = await Topic.find(filter)
    .populate("subject", "name slug")
    .sort({ order: 1, createdAt: 1 });

  return res
    .status(200)
    .json(new ApiResponse(200, topics, "Topics fetched successfully."));
});

// @desc    Create a new topic inside a subject (Admin Only)
// @route   POST /api/v1/topics
// @access  Private/Admin
const createTopic = asyncHandler(async (req, res) => {
  const { title, description, subjectId, order } = req.body;

  if (!title || !subjectId) {
    throw new ApiError(400, "Topic title and subjectId are required.");
  }

  const parentSubject = await Subject.findById(subjectId);
  if (!parentSubject) {
    throw new ApiError(404, "Selected subject does not exist.");
  }

  const topic = await Topic.create({
    title: title.trim(),
    description: description?.trim() || "",
    subject: subjectId,
    order: order || 0,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, topic, "Topic created successfully!"));
});

// @desc    Update a topic (Admin Only)
// @route   PATCH /api/v1/topics/:id
// @access  Private/Admin
const updateTopic = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, isActive, order } = req.body;

  const topic = await Topic.findById(id);
  if (!topic) {
    throw new ApiError(404, "Topic not found.");
  }

  if (title) {
    topic.title = title.trim();
    topic.slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
  if (description !== undefined) topic.description = description.trim();
  if (isActive !== undefined) topic.isActive = isActive;
  if (order !== undefined) topic.order = order;

  await topic.save();

  return res
    .status(200)
    .json(new ApiResponse(200, topic, "Topic updated successfully."));
});

// @desc    Delete a topic (Admin Only)
// @route   DELETE /api/v1/topics/:id
// @access  Private/Admin
const deleteTopic = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const topic = await Topic.findById(id);
  if (!topic) {
    throw new ApiError(404, "Topic not found.");
  }

  await topic.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Topic deleted successfully."));
});

export { createTopic, deleteTopic, getTopics, updateTopic };
