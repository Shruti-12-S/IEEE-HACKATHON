import { useEffect, useState } from "react";
import { Bell, CheckCircle2, Clock, RefreshCw, Calendar, BookOpen } from "lucide-react";
import { api } from "../api/client";
import { Empty, ErrorBox, Loading } from "../components/State";
import { fmtDate } from "../utils/format";

const getInitials = (name) => {
  if (!name) return "?";
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
};

const getAvatarColor = (name) => {
  if (!name) return "bg-[#F5F1E6]/70 text-[#5A5A55]";
  const colors = [
    "bg-[#6EC1FF]/20 text-[#0369A1] border border-[#6EC1FF]/35",
    "bg-[#E8C4FF]/30 text-[#6B21A8] border border-[#E8C4FF]/50",
    "bg-[#8BD35F]/20 text-[#2F6B1E] border border-[#8BD35F]/40",
    "bg-pink-50 text-pink-700 border border-pink-200/40",
    "bg-[#F5E01A]/30 text-[#6B5B00] border border-[#F5E01A]/50",
    "bg-purple-50 text-purple-700 border border-purple-200/40",
    "bg-cyan-50 text-cyan-700 border border-cyan-200/40"
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

const AdminOverdue = () => {
  const [issues, setIssues] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [rowFeedback, setRowFeedback] = useState({});

  const load = () => {
    setError("");
    api("/issues/overdue")
      .then(setIssues)
      .catch((err) => setError(err.message));
  };

  useEffect(() => { load(); }, []);

  const markReturned = async (id) => {
    setMessage("");
    setError("");
    setRowFeedback((prev) => ({ ...prev, [id]: null }));
    try {
      await api(`/issues/${id}/return`, { method: "PATCH" });
      setRowFeedback((prev) => ({ ...prev, [id]: { type: "success", text: "Returned & inventory restored." } }));
      setMessage("Return status updated and inventory restored.");
      load();
    } catch (err) {
      setRowFeedback((prev) => ({ ...prev, [id]: { type: "error", text: err.message } }));
    }
  };

  const sendReminder = async (id) => {
    setMessage("");
    setError("");
    setRowFeedback((prev) => ({ ...prev, [id]: null }));
    try {
      const res = await api(`/issues/${id}/remind`, { method: "POST" });
      const msg = res.message || "Overdue reminder notification sent.";
      setRowFeedback((prev) => ({ ...prev, [id]: { type: "success", text: msg } }));
      setMessage(msg);
      load();
    } catch (err) {
      setRowFeedback((prev) => ({ ...prev, [id]: { type: "error", text: err.message } }));
    }
  };

  const updateFine = async (id, fineStatus) => {
    setMessage("");
    setError("");
    setRowFeedback((prev) => ({ ...prev, [id]: null }));
    try {
      await api(`/issues/${id}/fine`, { method: "PATCH", body: { fineStatus } });
      const msg = `Fine marked ${fineStatus}.`;
      setRowFeedback((prev) => ({ ...prev, [id]: { type: "success", text: msg } }));
      setMessage(`Fine status updated to "${fineStatus}".`);
      load();
    } catch (err) {
      setRowFeedback((prev) => ({ ...prev, [id]: { type: "error", text: err.message } }));
    }
  };

  if (!issues) return <Loading label="Loading overdue books" />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#2A2A28] tracking-tight">Overdue Book Tracker</h2>
          <p className="text-xs sm:text-sm text-[#5A5A55] mt-1">Monitor expired loans, calculate outstanding penalties, and process quick returns.</p>
        </div>
        <button className="btn-secondary shrink-0 py-2 px-3.5 shadow-sm text-xs font-bold" onClick={load}>
          <RefreshCw className="h-4 w-4 text-[#5A5A55]" /> Refresh List
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-[#8BD35F]/60 bg-[#8BD35F]/20 p-4 text-sm font-semibold text-[#2A2A28] shadow-sm">
          {message}
        </div>
      )}
      {error && <ErrorBox message={error} />}

      {issues.length ? (
        <div className="min-w-0 w-full overflow-x-auto rounded-2xl border border-[#2A2A28]/10 bg-white shadow-[0_6px_18px_rgba(42,42,40,0.05)]">
          <table className="w-full min-w-[940px] text-left text-sm border-collapse">
            <thead className="border-b border-[#2A2A28]/10 bg-[#F5F1E6]/70 text-[11px] font-bold uppercase tracking-wider text-[#5A5A55]">
              <tr>
                <th className="px-4 py-3.5 whitespace-nowrap">Student</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Overdue Book</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Due Date</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Days Overdue</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Estimated Penalty</th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A28]/5">
              {issues.map((issue) => (
                <tr className="align-middle transition hover:bg-[#F5F1E6]/40" key={issue._id}>
                  {/* Student */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 select-none ${getAvatarColor(issue.student?.name)}`}>
                        {getInitials(issue.student?.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#2A2A28] leading-tight">{issue.student?.name || "Unknown Student"}</p>
                        <p className="text-xs text-[#5A5A55] font-medium mt-0.5">{issue.student?.email || "No email"}</p>
                      </div>
                    </div>
                  </td>

                  {/* Book */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-[#6EC1FF]/20 border border-[#6EC1FF]/35 flex items-center justify-center text-[#0369A1] shrink-0">
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <span className="max-w-[260px] truncate font-semibold text-[#2A2A28]" title={issue.book?.title}>{issue.book?.title || "Unknown Book"}</span>
                    </div>
                  </td>

                  {/* Due Date */}
                  <td className="px-4 py-3.5 text-xs font-semibold text-[#5A5A55] whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#5A5A55]/70" />
                      <span>{fmtDate(issue.dueDate)}</span>
                    </div>
                  </td>

                  {/* Days Overdue */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF7A5C]/15 px-2.5 py-0.5 text-xs font-bold text-[#B42318] border border-[#FF7A5C]/30">
                      <Clock className="h-3 w-3" /> {issue.daysOverdue} days
                    </span>
                  </td>

                  {/* Estimated Penalty */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="flex flex-col gap-1.5 items-start">
                      <span className="inline-flex items-center gap-1 rounded bg-[#FF7A5C]/15 border border-[#FF7A5C]/30 px-2 py-0.5 text-xs font-extrabold text-[#B42318]">
                        Rs. {issue.estimatedFine}
                      </span>
                      <select
                        value={issue.fineStatus === "paid" || issue.fineStatus === "waived" ? issue.fineStatus : "pending"}
                        onChange={(e) => updateFine(issue._id, e.target.value)}
                        className="rounded-lg border border-[#2A2A28]/15 bg-white px-2 py-1 text-[11px] font-bold text-[#2A2A28] outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="paid">Paid</option>
                        <option value="waived">Waived</option>
                      </select>
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="flex flex-col items-end gap-1.5">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          onClick={() => sendReminder(issue._id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#2A2A28]/15 bg-[#F5E01A]/40 px-3 py-2 text-xs font-bold text-[#2A2A28] hover:bg-[#F5E01A]/70 transition"
                        >
                          <Bell className="h-3.5 w-3.5" /> Send Reminder
                        </button>
                        <button
                          onClick={() => markReturned(issue._id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#2A2A28] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#2A2A28]/90 shadow-sm transition"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Mark Returned
                        </button>
                      </div>
                      {rowFeedback[issue._id]?.text && (
                        <p className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${rowFeedback[issue._id].type === "error" ? "bg-[#FF7A5C]/15 text-[#B42318]" : "bg-[#8BD35F]/20 text-[#2F6B1E]"}`}>
                          {rowFeedback[issue._id].text}
                        </p>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty title="No overdue books" text="All issued books are within their active loan periods." />
      )}
    </div>
  );
};

export default AdminOverdue;
