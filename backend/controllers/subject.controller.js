import Subject from "../models/Subject.model.js";
import Topic from "../models/Topic.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// @desc    Get all subjects (Students sirf active dekhenge, Admin sabhi dekhega)
// @route   GET /api/v1/subjects
// @access  Private
const getAllSubjects = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { isActive: true };

  const subjects = await Subject.find(filter).sort({ order: 1, createdAt: 1 });

  // Har subject ke andar kitne active topics hain uska count bhi attach karenge
  const subjectsWithCounts = await Promise.all(
    subjects.map(async (sub) => {
      const topicCount = await Topic.countDocuments({
        subject: sub._id,
        ...(req.user.role !== "admin" && { isActive: true }),
      });
      return {
        ...sub.toObject(),
        topicCount,
      };
    })
  );

  return res
    .status(200)
    .json(new ApiResponse(200, subjectsWithCounts, "Subjects fetched successfully."));
});

// @desc    Get single subject by slug along with its topics
// @route   GET /api/v1/subjects/:slug
// @access  Private
const getSubjectBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const subject = await Subject.findOne({ slug });

  if (!subject) {
    throw new ApiError(404, "Subject not found.");
  }

  if (!subject.isActive && req.user.role !== "admin") {
    throw new ApiError(403, "This subject is currently inactive.");
  }

  const topicFilter = {
    subject: subject._id,
    ...(req.user.role !== "admin" && { isActive: true }),
  };

  const topics = await Topic.find(topicFilter).sort({ order: 1, createdAt: 1 });

  return res
    .status(200)
    .json(
      new ApiResponse(200, { subject, topics }, "Subject details fetched successfully.")
    );
});

// @desc    Create a new subject (Admin Only)
// @route   POST /api/v1/subjects
// @access  Private/Admin
const createSubject = asyncHandler(async (req, res) => {
  const { name, description, icon, order } = req.body;

  if (!name || !description) {
    throw new ApiError(400, "Subject name and description are required.");
  }

  const existing = await Subject.findOne({
    name: { $regex: new RegExp(`^${name.trim()}$`, "i") },
  });

  if (existing) {
    throw new ApiError(409, "A subject with this name already exists.");
  }

  const subject = await Subject.create({
    name: name.trim(),
    description: description.trim(),
    icon: icon || "BookOpen",
    order: order || 0,
    createdBy: req.user._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, subject, "Subject created successfully!"));
});

// @desc    Update subject details or toggle active status (Admin Only)
// @route   PATCH /api/v1/subjects/:id
// @access  Private/Admin
const updateSubject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description, icon, isActive, order } = req.body;

  const subject = await Subject.findById(id);
  if (!subject) {
    throw new ApiError(404, "Subject not found.");
  }

  if (name) {
    subject.name = name.trim();
    subject.slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
  if (description !== undefined) subject.description = description.trim();
  if (icon !== undefined) subject.icon = icon;
  if (isActive !== undefined) subject.isActive = isActive;
  if (order !== undefined) subject.order = order;

  await subject.save();

  return res
    .status(200)
    .json(new ApiResponse(200, subject, "Subject updated successfully."));
});

// @desc    Safely delete a subject (Admin Only)
// @route   DELETE /api/v1/subjects/:id
// @access  Private/Admin
const deleteSubject = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const subject = await Subject.findById(id);
  if (!subject) {
    throw new ApiError(404, "Subject not found.");
  }

  // Safety Check: Agar subject ke andar topics hain toh delete na hone dein
  const linkedTopicsCount = await Topic.countDocuments({ subject: id });
  if (linkedTopicsCount > 0) {
    throw new ApiError(
      400,
      `Cannot delete subject because it has ${linkedTopicsCount} linked topics. Delete or move those topics first, or deactivate the subject instead.`
    );
  }

  await subject.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Subject deleted safely."));
});

export {
          createSubject, deleteSubject, getAllSubjects,
          getSubjectBySlug, updateSubject
};
