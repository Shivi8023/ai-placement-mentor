import { Check, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
          getAllContentForAdminAPI,
          reviewContentAPI,
} from "../../services/content.service";

const ContentApprovalPanel = () => {
  const [statusFilter, setStatusFilter] = useState("pending");
  const [items, setItems] = useState([]);
  const [rejectingId, setRejectingId] = useState(null);
  const [reason, setReason] = useState("");

  const fetchContent = async () => {
    try {
      const res = await getAllContentForAdminAPI(statusFilter);
      if (res.success) setItems(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchContent();
  }, [statusFilter]);

  const handleApprove = async (id) => {
    await reviewContentAPI(id, { status: "approved" });
    fetchContent();
  };

  const handleReject = async (id) => {
    if (!reason.trim()) return;
    await reviewContentAPI(id, { status: "rejected", rejectionReason: reason });
    setRejectingId(null);
    setReason("");
    fetchContent();
  };

  return (
    <div className="bg-[#1a1333] border border-purple-500/30 rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold flex items-center gap-2 text-purple-300">
          <ShieldCheck className="w-5 h-5" />
          Content Approval Queue ({items.length})
        </h2>

        <div className="flex gap-2">
          {["pending", "approved", "rejected"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg text-xs capitalize font-medium cursor-pointer ${
                statusFilter === st
                  ? "bg-purple-600 text-white"
                  : "bg-[#120d26] text-gray-400"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="text-gray-400 text-sm">No {statusFilter} submissions found.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item._id}
              className="p-4 rounded-xl bg-[#120d26] border border-purple-500/20 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 uppercase">
                    {item.type.replace("_", " ")}
                  </span>
                  <span className="text-xs text-gray-400 ml-2">
                    {item.subject?.name} → {item.topic?.title} • By {item.creator?.name}
                  </span>
                  <h3 className="font-semibold text-white mt-1">{item.title}</h3>
                  {item.contentData?.notesBody && (
                    <p className="text-xs text-gray-300 mt-1 line-clamp-2">
                      {item.contentData.notesBody}
                    </p>
                  )}
                  {item.contentData?.question && (
                    <p className="text-xs text-gray-300 mt-1">
                      Q: {item.contentData.question}
                    </p>
                  )}
                </div>

                {item.approvalStatus === "pending" && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleApprove(item._id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => setRejectingId(item._id)}
                      className="px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 text-xs font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                )}
              </div>

              {rejectingId === item._id && (
                <div className="flex gap-2 pt-2 border-t border-purple-500/20">
                  <input
                    type="text"
                    placeholder="Enter reason for rejection..."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="flex-1 px-3 py-1.5 bg-[#1a1333] border border-red-500/40 rounded-lg text-xs text-white"
                  />
                  <button
                    onClick={() => handleReject(item._id)}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-500 rounded-lg text-xs font-medium cursor-pointer"
                  >
                    Confirm Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContentApprovalPanel;