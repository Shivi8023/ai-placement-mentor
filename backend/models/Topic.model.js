import mongoose from "mongoose";

const topicSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Topic title is required"],
      trim: true,
    },
    slug: {
      type: String,
     
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      maxlength: [400, "Description cannot exceed 400 characters"],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Parent subject reference is required"],
      index: true, // Fast filtering by subject
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Ek hi subject ke andar duplicate topic title na ban sake (Compound Unique Index)
topicSchema.index({ subject: 1, slug: 1 }, { unique: true });

topicSchema.pre("validate", function () {
  if (this.title && !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
});

const Topic = mongoose.model("Topic", topicSchema);
export default Topic;