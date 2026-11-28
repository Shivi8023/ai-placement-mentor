import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [60, "Name cannot exceed 60 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // By default kisi bhi query mein password return nahi hoga
    },
    role: {
      type: String,
      enum: ["student", "creator", "admin"],
      default: "student",
    },
    profile: {
      avatar: { type: String, default: "" },
      college: { type: String, trim: true, default: "" },
      branch: { type: String, trim: true, default: "" },
      graduationYear: { type: Number },
      targetRole: { type: String, trim: true, default: "Software Engineer" },
      bio: { type: String, maxlength: 300, default: "" },
    },
    accountStatus: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },
    dailyGoalMinutes: {
      type: Number,
      default: 60,
      min: 15,
      max: 600,
    },
  },
  {
    timestamps: true, // createdAt aur updatedAt automatically ban jayenge
  }
);

// Middleware: Database mein user save karne se pehle password hash karna (Double-hash safe)
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  // Agar password pehle se bcrypt hashed hai ($2a$ ya $2b$), toh dobara hash na karein
  if (/^\$2[aby]\$\d+\$/.test(this.password)) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Custom Method: Login ke waqt plain password ko hashed password se compare karna
userSchema.methods.isPasswordCorrect = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;