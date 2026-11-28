import { Check, HelpCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { getAllQuizForAdminAPI, reviewQuizQuestionAPI } from "../../services/quiz.service";

const QuizApprovalPanel = () => {
  const [questions, setQuestions] = useState([]);

  const loadPendingQuizzes = async () => {
    try {
      const res = await getAllQuizForAdminAPI("pending");
      if (res.success) setQuestions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadPendingQuizzes();
  }, []);

  const handleReview = async (id, status) => {
    await reviewQuizQuestionAPI(id, status);
    loadPendingQuizzes();
  };

  if (questions.length === 0) return null;

  return (
    <div className="bg-[#1a1333] border border-indigo-500/30 rounded-2xl p-6 space-y-4">
      <h2 className="text-lg font-semibold text-indigo-300 flex items-center gap-2">
        <HelpCircle className="w-5 h-5" />
        Pending Quiz Questions ({questions.length})
      </h2>

      <div className="space-y-3">
        {questions.map((q) => (
          <div
            key={q._id}
            className="p-4 rounded-xl bg-[#120d26] border border-indigo-500/20 flex flex-wrap items-start justify-between gap-4"
          >
            <div className="space-y-1">
              <span className="text-xs text-gray-400">
                {q.subject?.name} → {q.topic?.title} • By {q.creator?.name}
              </span>
              <h3 className="font-semibold text-white text-sm">{q.questionText}</h3>
              <p className="text-xs text-emerald-300">
                Correct Answer: {q.options[q.correctOptionIndex]}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleReview(q._id, "approved")}
                className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-medium flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> Approve
              </button>
              <button
                onClick={() => handleReview(q._id, "rejected")}
                className="px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 text-xs font-medium flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuizApprovalPanel;