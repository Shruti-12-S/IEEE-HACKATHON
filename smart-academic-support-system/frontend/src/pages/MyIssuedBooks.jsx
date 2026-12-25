import { useEffect, useState } from "react";
import { api } from "../api/client";
import { Empty, ErrorBox, Loading } from "../components/State";
import { fmtDate, overdue } from "../utils/format";

const MyIssuedBooks = () => {
  const [issues, setIssues] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [rowFeedback, setRowFeedback] = useState({});
  const load = () => {
    setError("");
    api("/issues/my")
      .then(setIssues)
      .catch((err) => setError(err.message || "Failed to load issued books."));
  };
  useEffect(() => { load(); }, []);
  if (error && !issues) return <ErrorBox message={error} />;
  if (!issues) return <Loading label="Loading issued books" />;

  const run = async (id, action) => {
    setMessage("");
    setError("");
    setRowFeedback((prev) => ({ ...prev, [id]: null }));
    try {
      await api(`/issues/${id}/${action}`, { method: "PATCH", body: { notes: `Student requested ${action}` } });
      const msg =
        action === "cancel"
          ? "Request cancelled."
          : action === "renew"
          ? "Book renewed."
          : "Return request submitted for librarian confirmation.";
      setRowFeedback((prev) => ({ ...prev, [id]: { type: "success", text: msg } }));
      setMessage(msg);
      load();
    } catch (err) {
      setRowFeedback((prev) => ({ ...prev, [id]: { type: "error", text: err.message } }));
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold">My Issued Books</h2>
      {message && <div className="rounded-xl border border-[#8BD35F]/60 bg-[#8BD35F]/20 p-3.5 text-sm font-semibold text-[#2A2A28]">{message}</div>}
      {error && <div className="rounded-xl border border-[#FF7A5C]/40 bg-[#FF7A5C]/15 p-3.5 text-sm font-semibold text-[#B42318]">{error}</div>}
      {issues.length ? <div className="min-w-0 w-full overflow-x-auto rounded-2xl border border-[#2A2A28]/10 bg-white shadow-[0_6px_18px_rgba(42,42,40,0.05)]">
        <table className="w-full min-w-[780px] text-left text-sm border-collapse">
          <thead className="border-b border-[#2A2A28]/10 bg-[#F5F1E6]/70 text-[11px] font-bold uppercase tracking-wider text-[#5A5A55]">
            <tr>
              <th className="px-4 py-3.5 whitespace-nowrap">Book</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Status</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Due Date</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Due Tracking</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Fine</th>
              <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2A2A28]/5">{issues.map((issue) => (
            <tr className="align-middle transition hover:bg-[#F5F1E6]/40" key={issue._id}>
              <td className="px-4 py-3.5 font-semibold text-[#2A2A28] max-w-[260px] truncate" title={issue.book?.title}>{issue.book?.title}</td>
              <td className="px-4 py-3.5 whitespace-nowrap"><span className="inline-flex rounded-full bg-[#6EC1FF]/25 px-2.5 py-0.5 text-xs font-bold capitalize text-[#0369A1]">{issue.status.replace("_", " ")}</span></td>
              <td className="px-4 py-3.5 text-xs font-medium text-[#5A5A55] whitespace-nowrap">{fmtDate(issue.dueDate)}</td>
              <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                {issue.status === "returned"
                  ? <span className="text-[#2F6B1E] font-semibold">Returned</span>
                  : issue.status === "rejected"
                  ? <span className="text-[#5A5A55]">Closed</span>
                  : issue.status === "return_requested"
                  ? <span className="text-[#6B5B00] font-semibold">Return waiting for admin</span>
                  : overdue(issue.dueDate) && issue.status === "approved"
                  ? <span className="text-[#B42318] font-semibold">{Math.abs(issue.daysRemaining || 0)} days overdue</span>
                  : issue.daysRemaining != null
                  ? <span className="font-medium text-[#2A2A28]">{issue.daysRemaining} days left</span>
                  : <span className="text-[#5A5A55]">Not issued yet</span>}
              </td>
              <td className="px-4 py-3.5 whitespace-nowrap">{issue.estimatedFine ? <span className="font-bold text-[#B42318]">Rs. {issue.estimatedFine}</span> : <span className="text-[#5A5A55]">Rs. 0</span>}</td>
              <td className="px-4 py-3.5 text-right whitespace-nowrap">
                <div className="flex flex-col items-end gap-1.5">
                  <div className="flex flex-wrap justify-end gap-2">
                    {issue.status === "pending" && <button className="rounded-xl border border-[#FF7A5C]/40 bg-[#FF7A5C]/10 px-3 py-1.5 text-xs font-bold text-[#B42318] hover:bg-[#FF7A5C]/20" onClick={() => run(issue._id, "cancel")}>Cancel</button>}
                    {issue.status === "approved" && <><button className="rounded-xl border border-[#2A2A28]/15 bg-white px-3 py-1.5 text-xs font-bold text-[#2A2A28] hover:bg-[#F5E01A]/35" onClick={() => run(issue._id, "renew")}>Renew</button><button className="rounded-xl bg-[#2A2A28] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#2A2A28]/90" onClick={() => run(issue._id, "return")}>Request return</button></>}
                    {issue.status === "return_requested" && <span className="text-xs font-medium text-[#5A5A55]">Admin confirmation pending</span>}
                  </div>
                  {rowFeedback[issue._id]?.text && (
                    <p className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${rowFeedback[issue._id].type === "error" ? "bg-[#FF7A5C]/15 text-[#B42318]" : "bg-[#8BD35F]/20 text-[#2F6B1E]"}`}>
                      {rowFeedback[issue._id].text}
                    </p>
                  )}
                </div>
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div> : <Empty title="No issue history" text="Requested and issued books appear here." />}
    </div>
  );
};

export default MyIssuedBooks;
