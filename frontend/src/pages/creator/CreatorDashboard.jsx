import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  HelpCircle,
  Loader2,
  LogOut,
  PlaySquare,
  Plus,
  Trash2,
  Video,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import QuizCreatorForm from "../../components/dashboard/QuizCreatorForm";
import { useAuth } from "../../context/AuthContext";
import {
  createContentAPI,
  deleteContentAPI,
  getMySubmissionsAPI,
} from "../../services/content.service";
import { getAllSubjectsAPI, getTopicsBySubjectAPI } from "../../services/subject.service";

const CreatorDashboard = () => {
  const { user, logout } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Form States
  const [contentType, setContentType] = useState("notes");
  const [subjectId, setSubjectId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [mediaUrl, setMediaUrl] = useState("");
  const [notesBody, setNotesBody] = useState("");
  const [codeExample, setCodeExample] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [explanation, setExplanation] = useState("");
  const [commonMistakes, setCommonMistakes] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [thumbFile, setThumbFile] = useState(null);

  const loadInitialData = async () => {
    try {
      const [subRes, mySubRes] = await Promise.all([
        getAllSubjectsAPI(),
        getMySubmissionsAPI(),
      ]);
      if (subRes.success) setSubjects(subRes.data);
      if (mySubRes.success) setSubmissions(mySubRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (!subjectId) {
      setTopics([]);
      setTopicId("");
      return;
    }
    const fetchTopics = async () => {
      const res = await getTopicsBySubjectAPI(subjectId);
      if (res.success) setTopics(res.data);
    };
    fetchTopics();
  }, [subjectId]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setMediaUrl("");
    setNotesBody("");
    setCodeExample("");
    setQuestion("");
    setAnswer("");
    setExplanation("");
    setCommonMistakes("");
    setVideoFile(null);
    setThumbFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("type", contentType);
      formData.append("subjectId", subjectId);
      formData.append("topicId", topicId);
      formData.append("difficulty", difficulty);

      if (contentType === "short_video") {
        if (videoFile) formData.append("video", videoFile);
        if (thumbFile) formData.append("thumbnail", thumbFile);
      } else if (contentType === "long_video") {
        formData.append("mediaUrl", mediaUrl);
      } else if (contentType === "notes") {
        formData.append("notesBody", notesBody);
        formData.append("codeExample", codeExample);
      } else if (contentType === "interview_question") {
        formData.append("question", question);
        formData.append("answer", answer);
        formData.append("explanation", explanation);
        formData.append("commonMistakes", commonMistakes);
      }

      const res = await createContentAPI(formData);
      if (res.success) {
        setMessage({ type: "success", text: res.message });
        resetForm();
        setShowForm(false);
        loadInitialData();
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to submit content.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteContentAPI(id);
      loadInitialData();
    } catch (err) {
      setMessage({ type: "error", text: "Could not delete submission." });
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0a1f] text-white p-6 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#1a1333] border border-purple-500/30 rounded-2xl p-6">
          <div>
            <span className="text-xs uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-600/30 text-indigo-300 border border-indigo-500/30">
              Content Creator Studio
            </span>
            <h1 className="text-2xl font-bold mt-2">Welcome, {user?.name}!</h1>
            <p className="text-gray-400 text-sm">
              Create notes, short reels, interview Q&A, quizzes, and curated lectures
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                setShowForm(!showForm);
                setShowQuizForm(false);
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 font-semibold transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {showForm ? "Close Content Form" : "Add Content"}
            </button>

            <button
              onClick={() => {
                setShowQuizForm(!showQuizForm);
                setShowForm(false);
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600/25 hover:bg-indigo-600/40 text-indigo-200 border border-indigo-400/40 font-semibold transition cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              {showQuizForm ? "Close Quiz Form" : "Add Quiz MCQ"}
            </button>

            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        {/* Status Message */}
        {message.text && (
          <div
            className={`p-4 rounded-xl border flex items-center gap-2.5 text-sm ${
              message.type === "error"
                ? "bg-red-500/10 border-red-500/40 text-red-300"
                : "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{message.text}</span>
          </div>
        )}

        {/* Quiz Creator Form */}
        {showQuizForm && <QuizCreatorForm onCreated={loadInitialData} />}

        {/* Content Creation Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-[#1a1333] border border-purple-500/30 rounded-2xl p-6 space-y-5"
          >
            <h2 className="text-lg font-semibold text-purple-300">
              Submit New Educational Content
            </h2>

            {/* Content Type Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: "notes", label: "Learning Notes", icon: FileText },
                { id: "short_video", label: "Short Video (1-5m)", icon: Video },
                { id: "interview_question", label: "Interview Q&A", icon: HelpCircle },
                { id: "long_video", label: "YouTube Lecture", icon: PlaySquare },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setContentType(item.id)}
                    className={`p-3 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition cursor-pointer ${
                      contentType === item.id
                        ? "bg-purple-600/25 border-purple-400 text-purple-200"
                        : "bg-[#120d26] border-purple-500/20 text-gray-400"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Subject, Topic, Difficulty */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Subject *</label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
                >
                  <option value="">Select Subject</option>
                  {subjects.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Topic *</label>
                <select
                  value={topicId}
                  onChange={(e) => setTopicId(e.target.value)}
                  required
                  disabled={!subjectId}
                  className="w-full px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white disabled:opacity-50"
                >
                  <option value="">Select Topic</option>
                  {topics.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            {/* Title & Description */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Title *</label>
                <input
                  type="text"
                  placeholder="e.g., Kadane's Algorithm Explained Simply"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Short Summary</label>
                <input
                  type="text"
                  placeholder="Brief overview for students..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
                />
              </div>
            </div>

            {/* Conditional Fields based on Content Type */}
            {contentType === "notes" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    Detailed Notes & Explanation *
                  </label>
                  <textarea
                    rows={5}
                    placeholder="Write clear, structured notes with definitions, steps, and interview points..."
                    value={notesBody}
                    onChange={(e) => setNotesBody(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    Code Example (Optional)
                  </label>
                  <textarea
                    rows={4}
                    placeholder="// Paste C++ / Java / Python / JS code example here..."
                    value={codeExample}
                    onChange={(e) => setCodeExample(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm font-mono text-purple-200"
                  />
                </div>
              </div>
            )}

            {contentType === "short_video" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    Upload Video (MP4/WebM, max 50MB) *
                  </label>
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    onChange={(e) => setVideoFile(e.target.files[0])}
                    required
                    className="w-full text-sm text-gray-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-purple-600 file:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    Upload Thumbnail Image (Optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setThumbFile(e.target.files[0])}
                    className="w-full text-sm text-gray-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-600 file:text-white"
                  />
                </div>
              </div>
            )}

            {contentType === "long_video" && (
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  YouTube Video URL *
                </label>
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
                />
              </div>
            )}

            {contentType === "interview_question" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    Interview Question *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., What is the difference between Process and Thread?"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    Ideal Interview Answer *
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Write a crisp, interview-ready answer..."
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    Common Mistakes Candidates Make (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Confusing concurrency with parallelism"
                    value={commonMistakes}
                    onChange={(e) => setCommonMistakes(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 rounded-xl font-semibold text-sm flex items-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting for Approval...
                </>
              ) : (
                "Submit for Admin Approval"
              )}
            </button>
          </form>
        )}

        {/* My Submissions List */}
        <div className="bg-[#1a1333] border border-purple-500/30 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-purple-300">
            My Content Submissions ({submissions.length})
          </h2>

          {submissions.length === 0 ? (
            <p className="text-gray-400 text-sm">
              You haven&apos;t submitted any content yet. Click &quot;Add Content&quot; above to start!
            </p>
          ) : (
            <div className="space-y-3">
              {submissions.map((item) => (
                <div
                  key={item._id}
                  className="p-4 rounded-xl bg-[#120d26] border border-purple-500/20 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 uppercase">
                        {item.type.replace("_", " ")}
                      </span>
                      <span className="text-xs text-gray-400">
                        {item.subject?.name} → {item.topic?.title}
                      </span>
                    </div>
                    <h3 className="font-semibold text-white mt-1">{item.title}</h3>
                    {item.approvalStatus === "rejected" && item.rejectionReason && (
                      <p className="text-xs text-red-400 mt-1">
                        Rejection Reason: {item.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {item.approvalStatus === "pending" && (
                      <span className="flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        <Clock className="w-3.5 h-3.5" /> Pending Review
                      </span>
                    )}
                    {item.approvalStatus === "approved" && (
                      <span className="flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approved & Live
                      </span>
                    )}
                    {item.approvalStatus === "rejected" && (
                      <span className="flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">
                        <XCircle className="w-3.5 h-3.5" /> Rejected
                      </span>
                    )}

                    <button
                      onClick={() => handleDelete(item._id)}
                      className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition cursor-pointer"
                      title="Delete Submission"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreatorDashboard;