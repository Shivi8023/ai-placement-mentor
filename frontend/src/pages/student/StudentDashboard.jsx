import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  LogOut,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AIMentorPanel from "../../components/student/AIMentorPanel";
import { useAuth } from "../../context/AuthContext";
import { getMyProgressSummaryAPI } from "../../services/progress.service";
import { getTopicsBySubjectAPI } from "../../services/subject.service";

const StudentDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [progressData, setProgressData] = useState({
    overallPercentage: 0,
    totalTopicsCount: 0,
    totalCompletedCount: 0,
    completedTopicIds: [],
    subjectProgress: [],
  });
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [topics, setTopics] = useState([]);
  const [loadingTopics, setLoadingTopics] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await getMyProgressSummaryAPI();
        if (res.success) {
          setProgressData(res.data);
          if (res.data.subjectProgress.length > 0) {
            setSelectedSubjectId(res.data.subjectProgress[0].subjectId);
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadDashboard();
  }, []);

  useEffect(() => {
    if (!selectedSubjectId) return;
    const fetchTopics = async () => {
      setLoadingTopics(true);
      try {
        const res = await getTopicsBySubjectAPI(selectedSubjectId);
        if (res.success) setTopics(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingTopics(false);
      }
    };
    fetchTopics();
  }, [selectedSubjectId]);

  const activeSubject = progressData.subjectProgress.find(
    (s) => s.subjectId === selectedSubjectId
  );

  return (
    <div className="min-h-screen bg-[#0f0a1f] text-white p-6 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Welcome & Readiness Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#1a1333] border border-purple-500/30 rounded-2xl p-6">
          <div>
            <span className="text-xs uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-600/30 text-purple-300 border border-purple-500/30">
              Student Placement Hub
            </span>
            <h1 className="text-2xl font-bold mt-2">Welcome, {user?.name}!</h1>
            <p className="text-gray-400 text-sm">
              Track your syllabus mastery and prepare topic-by-topic
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-[#120d26] border border-purple-500/30 rounded-xl px-4 py-2.5 flex items-center gap-3">
              <Trophy className="w-5 h-5 text-amber-400" />
              <div>
                <div className="text-xs text-gray-400">Syllabus Progress</div>
                <div className="text-sm font-bold text-white">
                  {progressData.totalCompletedCount} / {progressData.totalTopicsCount} Topics ({progressData.overallPercentage}%)
                </div>
              </div>
            </div>

            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        {/* Subjects Grid */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-purple-300 flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Core Placement Subjects
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {progressData.subjectProgress.map((sub) => {
              const isSelected = sub.subjectId === selectedSubjectId;
              return (
                <button
                  key={sub.subjectId}
                  onClick={() => setSelectedSubjectId(sub.subjectId)}
                  className={`text-left p-5 rounded-2xl border transition cursor-pointer space-y-3 ${
                    isSelected
                      ? "bg-purple-600/20 border-purple-400 shadow-lg shadow-purple-950/30"
                      : "bg-[#1a1333] border-purple-500/20 hover:border-purple-500/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-white text-base">{sub.name}</h3>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                      {sub.percentage}%
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 line-clamp-2">
                    {sub.description}
                  </p>
                  <div className="space-y-1">
                    <div className="w-full h-1.5 bg-[#120d26] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-indigo-400 transition-all"
                        style={{ width: `${sub.percentage}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-gray-400">
                      {sub.completedTopics} of {sub.totalTopics} topics completed
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Topics List for Selected Subject */}
        <div className="bg-[#1a1333] border border-purple-500/30 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-indigo-300 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              {activeSubject?.name || "Subject"} — Learning Roadmap
            </h2>
            <span className="text-xs text-gray-400">
              Click any topic to start learning
            </span>
          </div>

          {loadingTopics ? (
            <p className="text-sm text-gray-400">Loading topics...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {topics.map((topic) => {
                const done = progressData.completedTopicIds.includes(topic._id);
                return (
                  <div
                    key={topic._id}
                    onClick={() => navigate(`/student/topic/${topic._id}`)}
                    className="p-4 rounded-xl bg-[#120d26] border border-purple-500/20 hover:border-purple-400 flex items-center justify-between gap-3 transition cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-500 shrink-0" />
                      )}
                      <div>
                        <h3 className="font-medium text-sm text-white group-hover:text-purple-300 transition">
                          {topic.title}
                        </h3>
                        <span className="text-[11px] text-gray-400">
                          Level: {topic.difficulty}
                        </span>
                      </div>
                    </div>

                    <span className="flex items-center gap-1 text-xs text-purple-300 font-medium">
                      Study <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* AI Placement Mentor Assistant (Phase 8) */}
        <AIMentorPanel topicContext={activeSubject?.name || ""} />
      </div>
    </div>
  );
};

export default StudentDashboard;