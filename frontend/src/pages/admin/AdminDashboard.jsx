import {
  AlertCircle,
  Bell,
  BookOpen,
  CheckCircle2,
  Layers,
  LogOut,
  Plus,
} from "lucide-react";
import { useEffect, useState } from "react";
import ContentApprovalPanel from "../../components/dashboard/ContentApprovalPanel";
import QuizApprovalPanel from "../../components/dashboard/QuizApprovalPanel";
import { useAuth } from "../../context/AuthContext";
import { getAllContentForAdminAPI } from "../../services/content.service";
import {
  createSubjectAPI,
  createTopicAPI,
  getAllSubjectsAPI,
  getTopicsBySubjectAPI,
} from "../../services/subject.service";

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [topics, setTopics] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);

  // Add Subject & Topic Form States
  const [newSubjectName, setNewSubjectName] = useState("");
  const [newSubjectDesc, setNewSubjectDesc] = useState("");
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [newTopicDifficulty, setNewTopicDifficulty] = useState("Beginner");
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  const loadSubjectsAndNotifications = async () => {
    try {
      const [subRes, pendingRes] = await Promise.all([
        getAllSubjectsAPI(),
        getAllContentForAdminAPI("pending"),
      ]);
      if (subRes.success) {
        setSubjects(subRes.data);
        if (!selectedSubject && subRes.data.length > 0) {
          setSelectedSubject(subRes.data[0]);
        }
      }
      if (pendingRes.success) {
        setPendingCount(pendingRes.data.length);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadSubjectsAndNotifications();
  }, []);

  useEffect(() => {
    if (!selectedSubject?._id) return;
    const loadTopics = async () => {
      const res = await getTopicsBySubjectAPI(selectedSubject._id);
      if (res.success) setTopics(res.data);
    };
    loadTopics();
  }, [selectedSubject]);

  const handleAddSubject = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: "", text: "" });
    try {
      const res = await createSubjectAPI({
        name: newSubjectName,
        description: newSubjectDesc,
      });
      if (res.success) {
        setNewSubjectName("");
        setNewSubjectDesc("");
        setStatusMsg({ type: "success", text: "Subject added successfully!" });
        loadSubjectsAndNotifications();
      }
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.response?.data?.message || "Failed to add subject.",
      });
    }
  };

  const handleAddTopic = async (e) => {
    e.preventDefault();
    if (!selectedSubject) return;
    setStatusMsg({ type: "", text: "" });
    try {
      const res = await createTopicAPI({
        title: newTopicTitle,
        subjectId: selectedSubject._id,
        difficulty: newTopicDifficulty,
      });
      if (res.success) {
        setNewTopicTitle("");
        setStatusMsg({ type: "success", text: "Topic added successfully!" });
        const topicRes = await getTopicsBySubjectAPI(selectedSubject._id);
        if (topicRes.success) setTopics(topicRes.data);
      }
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.response?.data?.message || "Failed to add topic.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0a1f] text-white p-6 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Header + Notification Bell */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#1a1333] border border-purple-500/30 rounded-2xl p-6">
          <div>
            <span className="text-xs uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-600/30 text-purple-300 border border-purple-500/30">
              Admin Control Center
            </span>
            <h1 className="text-2xl font-bold mt-2">Welcome, {user?.name}!</h1>
            <p className="text-gray-400 text-sm">
              Manage subjects, topics, and creator content approvals
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Live Notification Badge for Pending Requests */}
            <a
              href="#approval-queue"
              className="relative flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#120d26] border border-purple-500/30 hover:border-purple-400 transition"
            >
              <Bell className="w-5 h-5 text-purple-300" />
              <span className="text-sm font-medium">Pending Requests</span>
              {pendingCount > 0 && (
                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-500 text-black animate-pulse">
                  {pendingCount}
                </span>
              )}
            </a>

            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        {/* Alert Banner if new content is waiting */}
        {pendingCount > 0 && (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm">
              <Bell className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                You have <strong>{pendingCount}</strong> new content submission(s) waiting for approval!
              </span>
            </div>
            <a
              href="#approval-queue"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-500 text-black hover:bg-amber-400 transition"
            >
              Review Now ↓
            </a>
          </div>
        )}

        {statusMsg.text && (
          <div
            className={`p-3.5 rounded-xl border flex items-center gap-2 text-sm ${
              statusMsg.type === "error"
                ? "bg-red-500/10 border-red-500/40 text-red-300"
                : "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
            }`}
          >
            {statusMsg.type === "error" ? (
              <AlertCircle className="w-4 h-4" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* Content & Quiz Approval Queue Section */}
        <div id="approval-queue" className="space-y-6">
          <ContentApprovalPanel onActionComplete={loadSubjectsAndNotifications} />
          <QuizApprovalPanel />
        </div>

        {/* Subjects & Topics Manager */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Subjects */}
          <div className="bg-[#1a1333] border border-purple-500/30 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-purple-300">
              <BookOpen className="w-5 h-5" />
              Subjects ({subjects.length})
            </h2>

            <form onSubmit={handleAddSubject} className="space-y-3">
              <input
                type="text"
                placeholder="New Subject Name (e.g., System Design)"
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
                required
                className="w-full px-3.5 py-2 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Short description..."
                  value={newSubjectDesc}
                  onChange={(e) => setNewSubjectDesc(e.target.value)}
                  className="flex-1 px-3.5 py-2 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-xl text-sm font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
            </form>

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {subjects.map((sub) => (
                <button
                  key={sub._id}
                  onClick={() => setSelectedSubject(sub)}
                  className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                    selectedSubject?._id === sub._id
                      ? "bg-purple-600/25 border-purple-400"
                      : "bg-[#120d26] border-purple-500/20 hover:border-purple-500/40"
                  }`}
                >
                  <div className="font-medium text-sm">{sub.name}</div>
                  <div className="text-xs text-gray-400 truncate">
                    {sub.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Topics */}
          <div className="bg-[#1a1333] border border-purple-500/30 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-indigo-300">
              <Layers className="w-5 h-5" />
              Topics in {selectedSubject?.name || "Subject"} ({topics.length})
            </h2>

            <form onSubmit={handleAddTopic} className="flex gap-2">
              <input
                type="text"
                placeholder="New Topic Title..."
                value={newTopicTitle}
                onChange={(e) => setNewTopicTitle(e.target.value)}
                required
                className="flex-1 px-3.5 py-2 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
              />
              <select
                value={newTopicDifficulty}
                onChange={(e) => setNewTopicDifficulty(e.target.value)}
                className="px-3 py-2 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-sm font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </form>

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {topics.map((topic) => (
                <div
                  key={topic._id}
                  className="p-3 rounded-xl bg-[#120d26] border border-purple-500/20 flex items-center justify-between"
                >
                  <span className="text-sm font-medium">{topic.title}</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
                    {topic.difficulty}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;