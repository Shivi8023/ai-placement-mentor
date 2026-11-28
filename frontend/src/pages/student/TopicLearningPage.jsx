import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Code2,
  FileText,
  HelpCircle,
  PlaySquare,
  RotateCcw,
  Sparkles,
  Trophy,
  Video,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getApprovedTopicContentAPI } from "../../services/content.service";
import {
  getMyProgressSummaryAPI,
  toggleTopicCompletionAPI,
} from "../../services/progress.service";
import { getTopicQuizAPI, submitTopicQuizAPI } from "../../services/quiz.service";

const getYouTubeEmbedUrl = (url) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url?.match(regExp);
  const videoId = match && match[2].length === 11 ? match[2] : null;
  return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
};

const TopicLearningPage = () => {
  const { topicId } = useParams();
  const [activeTab, setActiveTab] = useState("notes");
  const [difficulty, setDifficulty] = useState("All");
  const [content, setContent] = useState({
    shortVideos: [],
    notes: [],
    interviewQuestions: [],
    longVideos: [],
  });
  const [isCompleted, setIsCompleted] = useState(false);
  const [openAnswers, setOpenAnswers] = useState({});
  const [loading, setLoading] = useState(true);

  // Quiz States
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [bestAttempt, setBestAttempt] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizSubmitting, setQuizSubmitting] = useState(false);

  const loadTopicData = async () => {
    setLoading(true);
    try {
      const [contentRes, progRes] = await Promise.all([
        getApprovedTopicContentAPI(topicId, { difficulty }),
        getMyProgressSummaryAPI(),
      ]);

      if (contentRes.success) {
        setContent(contentRes.data);
      }
      if (progRes.success) {
        setIsCompleted(progRes.data.completedTopicIds.includes(topicId));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadQuizData = async () => {
    setQuizLoading(true);
    setQuizResult(null);
    setQuizAnswers({});
    try {
      const res = await getTopicQuizAPI(topicId);
      if (res.success) {
        setQuizQuestions(res.data.questions || []);
        setBestAttempt(res.data.bestAttempt || null);
      }
    } catch (err) {
      console.error("Quiz load error:", err);
    } finally {
      setQuizLoading(false);
    }
  };

  useEffect(() => {
    loadTopicData();
  }, [topicId, difficulty]);

  useEffect(() => {
    loadQuizData();
  }, [topicId]);

  const handleToggleComplete = async () => {
    try {
      const res = await toggleTopicCompletionAPI(topicId);
      if (res.success) {
        setIsCompleted(res.data.completed);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleAnswer = (id) => {
    setOpenAnswers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectOption = (questionId, optionIdx) => {
    if (quizResult) return;
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmitQuiz = async () => {
    if (Object.keys(quizAnswers).length < quizQuestions.length) {
      alert("Please answer all questions before submitting!");
      return;
    }
    setQuizSubmitting(true);
    try {
      const res = await submitTopicQuizAPI(topicId, quizAnswers);
      if (res.success) {
        setQuizResult(res.data);
      }
    } catch (err) {
      console.error("Quiz submit error:", err);
    } finally {
      setQuizSubmitting(false);
    }
  };

  const tabs = [
    { id: "notes", label: `Notes (${content.notes.length})`, icon: FileText },
    { id: "short_video", label: `Short Videos (${content.shortVideos.length})`, icon: Video },
    { id: "interview_question", label: `Interview Q&A (${content.interviewQuestions.length})`, icon: HelpCircle },
    { id: "long_video", label: `Full Lectures (${content.longVideos.length})`, icon: PlaySquare },
    { id: "quiz", label: `Topic Quiz (${quizQuestions.length})`, icon: Award },
  ];

  return (
    <div className="min-h-screen bg-[#0f0a1f] text-white p-6 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#1a1333] border border-purple-500/30 rounded-2xl p-5">
          <Link
            to="/student"
            className="flex items-center gap-2 text-sm text-purple-300 hover:text-purple-200 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Subjects & Topics
          </Link>

          <div className="flex items-center gap-3">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="px-3 py-2 bg-[#120d26] border border-purple-500/30 rounded-xl text-xs text-white"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <button
              type="button"
              onClick={handleToggleComplete}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                isCompleted
                  ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                  : "bg-purple-600 hover:bg-purple-500 border-purple-400 text-white"
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Completed
                </>
              ) : (
                <>
                  <Circle className="w-4 h-4" /> Mark Topic Completed
                </>
              )}
            </button>
          </div>
        </div>

        {/* 5 Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`p-3.5 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-purple-600/25 border-purple-400 text-purple-200"
                    : "bg-[#1a1333] border-purple-500/20 text-gray-400 hover:border-purple-500/40"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content Display Area */}
        {loading && activeTab !== "quiz" ? (
          <div className="text-center py-12 text-gray-400">
            Loading topic materials...
          </div>
        ) : (
          <div className="space-y-4">
            {/* 1. NOTES */}
            {activeTab === "notes" &&
              (content.notes.length === 0 ? (
                <EmptyState text="No approved notes available for this topic yet." />
              ) : (
                content.notes.map((note) => (
                  <div
                    key={note._id}
                    className="bg-[#1a1333] border border-purple-500/30 rounded-2xl p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-white">{note.title}</h3>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300">
                        {note.difficulty}
                      </span>
                    </div>
                    {note.description && (
                      <p className="text-sm text-gray-400">{note.description}</p>
                    )}
                    <div className="text-gray-200 text-sm leading-relaxed whitespace-pre-line bg-[#120d26] p-4 rounded-xl border border-purple-500/20">
                      {note.contentData?.notesBody}
                    </div>
                    {note.contentData?.codeExample && (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs text-purple-300 font-medium">
                          <Code2 className="w-4 h-4" /> Code Example
                        </div>
                        <pre className="p-4 rounded-xl bg-[#0b0717] border border-indigo-500/30 text-xs font-mono text-emerald-300 overflow-x-auto">
                          {note.contentData.codeExample}
                        </pre>
                      </div>
                    )}
                    <p className="text-xs text-gray-500">
                      Contributed by {note.creator?.name || "Verified Creator"}
                    </p>
                  </div>
                ))
              ))}

            {/* 2. SHORT VIDEOS */}
            {activeTab === "short_video" &&
              (content.shortVideos.length === 0 ? (
                <EmptyState text="No short learning videos uploaded for this topic yet." />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {content.shortVideos.map((vid) => (
                    <div
                      key={vid._id}
                      className="bg-[#1a1333] border border-purple-500/30 rounded-2xl overflow-hidden flex flex-col"
                    >
                      <video
                        src={vid.mediaUrl}
                        poster={vid.thumbnailUrl || undefined}
                        controls
                        className="w-full aspect-video bg-black object-cover"
                      />
                      <div className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                            {vid.difficulty}
                          </span>
                          <span className="text-xs text-gray-400">
                            By {vid.creator?.name}
                          </span>
                        </div>
                        <h3 className="font-semibold text-white">{vid.title}</h3>
                        {vid.description && (
                          <p className="text-xs text-gray-400">{vid.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))}

            {/* 3. INTERVIEW QUESTIONS */}
            {activeTab === "interview_question" &&
              (content.interviewQuestions.length === 0 ? (
                <EmptyState text="No interview questions added for this topic yet." />
              ) : (
                content.interviewQuestions.map((iq, index) => {
                  const isOpen = !!openAnswers[iq._id];
                  return (
                    <div
                      key={iq._id}
                      className="bg-[#1a1333] border border-purple-500/30 rounded-2xl p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <span className="text-xs text-purple-400 font-semibold">
                            Question #{index + 1} • {iq.difficulty}
                          </span>
                          <h3 className="text-base font-semibold text-white mt-1">
                            {iq.contentData?.question || iq.title}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleAnswer(iq._id)}
                          className="px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-xs font-medium flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          {isOpen ? (
                            <>
                              Hide Answer <ChevronUp className="w-3.5 h-3.5" />
                            </>
                          ) : (
                            <>
                              View Answer <ChevronDown className="w-3.5 h-3.5" />
                            </>
                          )}
                        </button>
                      </div>

                      {isOpen && (
                        <div className="pt-3 border-t border-purple-500/20 space-y-3">
                          <div className="p-4 rounded-xl bg-[#120d26] text-sm text-gray-200 whitespace-pre-line">
                            {iq.contentData?.answer}
                          </div>
                          {iq.contentData?.commonMistakes && (
                            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                              <span>
                                <strong>Avoid This Mistake:</strong>{" "}
                                {iq.contentData.commonMistakes}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              ))}

            {/* 4. FULL LECTURES */}
            {activeTab === "long_video" &&
              (content.longVideos.length === 0 ? (
                <EmptyState text="No curated YouTube lectures linked for this topic yet." />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {content.longVideos.map((lecture) => (
                    <div
                      key={lecture._id}
                      className="bg-[#1a1333] border border-purple-500/30 rounded-2xl overflow-hidden"
                    >
                      <iframe
                        src={getYouTubeEmbedUrl(lecture.mediaUrl)}
                        title={lecture.title}
                        allowFullScreen
                        className="w-full aspect-video border-0"
                      />
                      <div className="p-4">
                        <h3 className="font-semibold text-white">{lecture.title}</h3>
                        <p className="text-xs text-gray-400 mt-1">
                          Curated by {lecture.creator?.name}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ))}

            {/* 5. TOPIC QUIZ */}
            {activeTab === "quiz" && (
              <div className="space-y-5">
                {quizLoading ? (
                  <div className="text-center py-10 text-gray-400">
                    Loading topic quiz...
                  </div>
                ) : quizQuestions.length === 0 ? (
                  <EmptyState text="No quiz questions available for this topic yet." />
                ) : (
                  <>
                    {bestAttempt && !quizResult && (
                      <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-indigo-200">
                          <Trophy className="w-4 h-4 text-amber-400" />
                          Your Best Score:{" "}
                          <strong>
                            {bestAttempt.score}/{bestAttempt.totalQuestions} (
                            {bestAttempt.percentage}%)
                          </strong>
                        </span>
                        <span className="text-xs text-gray-400">
                          Retake anytime to improve!
                        </span>
                      </div>
                    )}

                    {quizResult && (
                      <div className="bg-[#1a1333] border border-purple-400/50 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1">
                          <span className="text-xs uppercase tracking-wider text-purple-300 flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5" /> Quiz Completed
                          </span>
                          <h3 className="text-2xl font-bold text-white">
                            You Scored {quizResult.score} / {quizResult.totalQuestions} (
                            {quizResult.percentage}%)
                          </h3>
                          <p className="text-xs text-gray-400">
                            {quizResult.percentage >= 70
                              ? "Great job! You have strong command over this topic."
                              : "Review the explanations below and try again to master this topic."}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={loadQuizData}
                          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-semibold flex items-center gap-2 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" /> Retake Quiz
                        </button>
                      </div>
                    )}

                    {(quizResult ? quizResult.results : quizQuestions).map((q, idx) => {
                      const qId = quizResult ? q.questionId : q._id;
                      return (
                        <div
                          key={qId}
                          className="bg-[#1a1333] border border-purple-500/30 rounded-2xl p-5 space-y-3"
                        >
                          <h4 className="font-semibold text-white text-base">
                            <span className="text-purple-400 mr-2">Q{idx + 1}.</span>
                            {q.questionText}
                          </h4>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {q.options.map((opt, optIdx) => {
                              const isSelected = quizResult
                                ? q.selectedIndex === optIdx
                                : quizAnswers[qId] === optIdx;
                              const isCorrect =
                                quizResult && q.correctOptionIndex === optIdx;
                              const isWrongSelected =
                                quizResult && isSelected && !isCorrect;

                              let btnStyle =
                                "bg-[#120d26] border-purple-500/20 text-gray-300 hover:border-purple-400";
                              if (!quizResult && isSelected) {
                                btnStyle =
                                  "bg-purple-600/30 border-purple-400 text-white font-medium";
                              } else if (isCorrect) {
                                btnStyle =
                                  "bg-emerald-500/20 border-emerald-400 text-emerald-200 font-medium";
                              } else if (isWrongSelected) {
                                btnStyle =
                                  "bg-red-500/20 border-red-400 text-red-200";
                              }

                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  onClick={() => handleSelectOption(qId, optIdx)}
                                  className={`p-3 rounded-xl border text-left text-sm flex items-center justify-between gap-2 transition cursor-pointer ${btnStyle}`}
                                >
                                  <span>
                                    <strong className="mr-2 text-xs opacity-75">
                                      {String.fromCharCode(65 + optIdx)}.
                                    </strong>
                                    {opt}
                                  </span>
                                  {isCorrect && (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                  )}
                                  {isWrongSelected && (
                                    <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {quizResult && q.explanation && (
                            <div className="p-3 rounded-xl bg-[#120d26] border border-indigo-500/30 text-xs text-indigo-200">
                              <strong>Explanation:</strong> {q.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {!quizResult && (
                      <button
                        type="button"
                        onClick={handleSubmitQuiz}
                        disabled={quizSubmitting}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 font-semibold text-sm cursor-pointer"
                      >
                        {quizSubmitting ? "Evaluating..." : "Submit Quiz Answers"}
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const EmptyState = ({ text }) => (
  <div className="bg-[#1a1333] border border-purple-500/20 rounded-2xl p-10 text-center text-gray-400 text-sm">
    {text}
  </div>
);

export default TopicLearningPage;