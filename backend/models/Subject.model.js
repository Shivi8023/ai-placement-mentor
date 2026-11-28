import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Subject name is required"],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Subject description is required"],
      maxlength: [300, "Description cannot exceed 300 characters"],
    },
    icon: {
      type: String,
      default: "BookOpen", // Lucide icon name frontend par render karne ke liye
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0, // Subjects ko custom order mein dikhane ke liye
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);
subjectSchema.pre("validate", function () {
  if (this.name && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
});
// Helper: Name se automatically URL-friendly slug banana (e.g., "DBMS and SQL" -> "dbms-and-sql")

const Subject = mongoose.model("Subject", subjectSchema);
export default Subject;