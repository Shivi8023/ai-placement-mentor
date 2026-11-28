import { AlertCircle, GraduationCap, Loader2, Lock, Mail, Sparkles, User } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getDashboardPathByRole } from "../../routes/RoleRoute";

const Register = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      role: "student",
    },
  });

  const selectedRole = watch("role");

  const onSubmit = async (data) => {
    setServerError("");
    setIsSubmitting(true);
    try {
      const res = await registerUser(data);
      if (res.success) {
        navigate(getDashboardPathByRole(res.data.user.role));
      }
    } catch (error) {
      setServerError(
        error.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0a1f] text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#1a1333] border border-purple-500/30 rounded-2xl p-8 shadow-2xl">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-purple-600/20 border border-purple-500/40 text-purple-400 mb-3">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Create Your Account
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Start your AI-powered placement journey
          </p>
        </div>

        {/* Server Error */}
        {serverError && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 flex items-center gap-2.5 text-red-300 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              I am joining as a:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`flex items-center justify-center p-2.5 rounded-xl border text-sm font-medium cursor-pointer transition ${
                  selectedRole === "student"
                    ? "bg-purple-600/20 border-purple-400 text-purple-200"
                    : "bg-[#120d26] border-purple-500/20 text-gray-400"
                }`}
              >
                <input
                  type="radio"
                  value="student"
                  {...register("role")}
                  className="hidden"
                />
                Student
              </label>

              <label
                className={`flex items-center justify-center p-2.5 rounded-xl border text-sm font-medium cursor-pointer transition ${
                  selectedRole === "creator"
                    ? "bg-purple-600/20 border-purple-400 text-purple-200"
                    : "bg-[#120d26] border-purple-500/20 text-gray-400"
                }`}
              >
                <input
                  type="radio"
                  value="creator"
                  {...register("role")}
                  className="hidden"
                />
                Content Creator
              </label>
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Shivani Chourasiya"
                {...register("name", {
                  required: "Full name is required",
                  minLength: { value: 2, message: "Minimum 2 characters required" },
                })}
                className="w-full pl-10 pr-4 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-400"
              />
            </div>
            {errors.name && (
              <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                placeholder="you@example.com"
                {...register("email", { required: "Email is required" })}
                className="w-full pl-10 pr-4 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-400"
              />
            </div>
            {errors.email && (
              <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>
            )}
          </div>

          {/* College (Optional for Students) */}
          {selectedRole === "student" && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                College / University (Optional)
              </label>
              <div className="relative">
                <GraduationCap className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="e.g., IET-DAVV, Indore"
                  {...register("college")}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-400"
                />
              </div>
            </div>
          )}

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                placeholder="Minimum 6 characters"
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 6, message: "Password must be at least 6 characters" },
                })}
                className="w-full pl-10 pr-4 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-400"
              />
            </div>
            {errors.password && (
              <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 rounded-xl font-semibold text-white transition flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-purple-400 hover:text-purple-300 font-medium">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;