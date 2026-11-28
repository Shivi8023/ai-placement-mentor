import { AlertCircle, CheckCircle2, HelpCircle, PlusCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { createQuizQuestionAPI } from "../../services/quiz.service";
import { getAllSubjectsAPI, getTopicsBySubjectAPI } from "../../services/subject.service";

const QuizCreatorForm = ({ onCreated }) => {
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [subjectId, setSubjectId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctOptionIndex, setCorrectOptionIndex] = useState(0);
  const [explanation, setExplanation] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [status, setStatus] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getAllSubjectsAPI().then((res) => {
      if (res.success && res.data.length > 0) {
        setSubjects(res.data);
        setSubjectId(res.data[0]._id);
      }
    });
  }, []);

  useEffect(() => {
    if (!subjectId) return;
    getTopicsBySubjectAPI(subjectId).then((res) => {
      if (res.success) {
        setTopics(res.data);
        setTopicId(res.data[0]?._id || "");
      }
    });
  }, [subjectId]);

  const handleOptionChange = (idx, val) => {
    const updated = [...options];
    updated[idx] = val;
    setOptions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", text: "" });
    if (options.some((opt) => !opt.trim())) {
      setStatus({ type: "error", text: "Please fill all 4 options." });
      return;
    }

    setLoading(true);
    try {
      const res = await createQuizQuestionAPI({
        subjectId,
        topicId,
        questionText,
        options,
        correctOptionIndex: Number(correctOptionIndex),
        explanation,
        difficulty,
      });

      if (res.success) {
        setStatus({ type: "success", text: res.message });
        setQuestionText("");
        setOptions(["", "", "", ""]);
        setExplanation("");
        if (onCreated) onCreated();
      }
    } catch (err) {
      setStatus({
        type: "error",
        text: err.response?.data?.message || "Failed to add quiz question.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#1a1333] border border-purple-500/30 rounded-2xl p-6 space-y-4">
      <h2 className="text-lg font-semibold text-purple-300 flex items-center gap-2">
        <HelpCircle className="w-5 h-5" />
        Create Topic Quiz MCQ
      </h2>

      {status.text && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
            status.type === "error"
              ? "bg-red-500/10 border-red-500/40 text-red-300"
              : "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
          }`}
        >
          {status.type === "error" ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>{status.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
          >
            {subjects.map((s) => (
              <option key={s._id} value={s._id}>{s.name}</option>
            ))}
          </select>

          <select
            value={topicId}
            onChange={(e) => setTopicId(e.target.value)}
            className="px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
          >
            {topics.map((t) => (
              <option key={t._id} value={t._id}>{t.title}</option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <input
          type="text"
          placeholder="Enter MCQ Question..."
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
          required
          className="w-full px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {options.map((opt, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="radio"
                name="correctOption"
                checked={Number(correctOptionIndex) === idx}
                onChange={() => setCorrectOptionIndex(idx)}
                title="Mark as correct option"
                className="accent-purple-500 cursor-pointer"
              />
              <input
                type="text"
                placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                value={opt}
                onChange={(e) => handleOptionChange(idx, e.target.value)}
                required
                className="flex-1 px-3 py-2 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
              />
            </div>
          ))}
        </div>

        <input
          type="text"
          placeholder="Answer explanation (shown to student after quiz)..."
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white"
        />

        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-semibold flex items-center gap-2 cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          {loading ? "Saving..." : "Submit Quiz Question"}
        </button>
      </form>
    </div>
  );
};

export default QuizCreatorForm;