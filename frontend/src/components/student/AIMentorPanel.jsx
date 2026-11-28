import {
          Bot,
          BrainCircuit,
          Loader2,
          Map,
          MessageSquareCode,
          Send,
          Sparkles,
          User,
} from "lucide-react";
import { useState } from "react";
import { askAIMentorAPI } from "../../services/aiMentor.service";

const MODES = [
  {
    id: "doubt_solver",
    label: "Doubt & Code Solver",
    icon: MessageSquareCode,
    placeholder: "Ask any DSA, SQL, OS, OOPs doubt or paste code to optimize...",
    starterPrompt: "Explain Kadane's Algorithm with time complexity and edge cases.",
  },
  {
    id: "mock_interview",
    label: "Mock Interviewer",
    icon: BrainCircuit,
    placeholder: "Type 'Start DSA & DBMS interview' or answer the interviewer's question...",
    starterPrompt: "Start a technical mock interview on Arrays and SQL Joins.",
  },
  {
    id: "roadmap",
    label: "Study Roadmap",
    icon: Map,
    placeholder: "Enter target role & timeline (e.g., SDE-1 placement in 4 weeks)...",
    starterPrompt: "Create a 4-week placement preparation roadmap for SDE-1.",
  },
];

const AIMentorPanel = ({ topicContext = "" }) => {
  const [mode, setMode] = useState("doubt_solver");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hi! I'm your **AI Placement Mentor**. Choose a mode above — ask a technical doubt, take a mock interview, or generate a personalized study roadmap!",
    },
  ]);

  const activeModeObj = MODES.find((m) => m.id === mode) || MODES[0];

  const handleSend = async (customPrompt) => {
    const query = (customPrompt ?? input).trim();
    if (!query || loading) return;

    const recentHistory = messages.slice(-6);
    setMessages((prev) => [...prev, { sender: "user", text: query }]);
    if (!customPrompt) setInput("");
    setLoading(true);

    try {
      const res = await askAIMentorAPI({
        message: query,
        mode,
        topicContext,
        history: recentHistory,
      });
      if (res.success) {
        setMessages((prev) => [...prev, { sender: "ai", text: res.data.reply }]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "⚠️ Could not reach AI Mentor server. Please ensure backend is running.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#1a1333] border border-purple-500/30 rounded-2xl p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-1.5">
              AI Placement Mentor <Sparkles className="w-4 h-4 text-amber-400" />
            </h2>
            <p className="text-xs text-gray-400">
              24/7 Interview Coach • Doubt Solver • Study Planner
            </p>
          </div>
        </div>

        {/* Mode Switcher Pills */}
        <div className="flex flex-wrap gap-2">
          {MODES.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition cursor-pointer ${
                  mode === m.id
                    ? "bg-purple-600/30 border-purple-400 text-purple-200"
                    : "bg-[#120d26] border-purple-500/20 text-gray-400 hover:border-purple-500/40"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Starter Prompt Chip */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-gray-400">Try prompt:</span>
        <button
          type="button"
          onClick={() => handleSend(activeModeObj.starterPrompt)}
          className="px-3 py-1 rounded-full bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-200 transition cursor-pointer"
        >
          “{activeModeObj.starterPrompt}”
        </button>
      </div>

      {/* Chat Messages Feed */}
      <div className="bg-[#120d26] border border-purple-500/20 rounded-xl p-4 h-80 overflow-y-auto space-y-3">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2.5 ${
              msg.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {msg.sender === "ai" && (
              <div className="p-1.5 rounded-lg bg-purple-600/30 text-purple-300 shrink-0 mt-0.5">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div
              className={`max-w-[82%] p-3.5 rounded-2xl text-sm whitespace-pre-line leading-relaxed ${
                msg.sender === "user"
                  ? "bg-purple-600 text-white rounded-br-sm"
                  : "bg-[#1a1333] border border-purple-500/25 text-gray-200 rounded-bl-sm"
              }`}
            >
              {msg.text}
            </div>

            {msg.sender === "user" && (
              <div className="p-1.5 rounded-lg bg-indigo-600/30 text-indigo-300 shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-purple-300">
            <Loader2 className="w-4 h-4 animate-spin" />
            AI Mentor is analyzing your query...
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex gap-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={activeModeObj.placeholder}
          className="flex-1 px-4 py-3 bg-[#120d26] border border-purple-500/30 rounded-xl text-sm text-white focus:outline-none focus:border-purple-400"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 font-semibold text-sm flex items-center gap-2 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          Ask AI
        </button>
      </form>
    </div>
  );
};

export default AIMentorPanel;