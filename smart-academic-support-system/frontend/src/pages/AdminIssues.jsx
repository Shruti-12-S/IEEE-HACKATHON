import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, RefreshCw, RotateCcw, Search, Timer, Undo2, XCircle, Calendar, AlertCircle, BookOpen, User, Tag, FileText } from "lucide-react";
import { api } from "../api/client";
import { Empty, ErrorBox, Loading } from "../components/State";
import { fmtDate, overdue } from "../utils/format";

const statusTone = {
  pending: "bg-[#F5E01A]/35 text-[#6B5B00] border border-[#E5C800]/40",
  approved: "bg-[#6EC1FF]/25 text-[#0369A1] border border-[#6EC1FF]/40",
  rejected: "bg-[#FF7A5C]/20 text-[#B42318] border border-[#FF7A5C]/40",
  return_requested: "bg-[#E8C4FF]/60 text-[#2A2A28] border border-[#E8C4FF]",
  returned: "bg-[#8BD35F]/25 text-[#2F6B1E] border border-[#8BD35F]/40"
};

const statusDot = {
  pending: "bg-[#C7AC00]",
  approved: "bg-[#0369A1]",
  rejected: "bg-[#B42318]",
  return_requested: "bg-[#7C3AED]",
  returned: "bg-[#4D8B2A]"
};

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
    "bg-pink-50 text-pink-700 border border-pink-200/45",
    "bg-[#F5E01A]/30 text-[#6B5B00] border border-[#F5E01A]/50",
    "bg-purple-50 text-purple-700 border border-purple-200/45",
    "bg-cyan-50 text-cyan-700 border border-cyan-200/45"
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

const AdminIssues = () => {
  const [issues, setIssues] = useState(null);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ q: "", status: "all", overdue: false });
  const [debouncedQ, setDebouncedQ] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [loanDays, setLoanDays] = useState(14);
  const [extendDays, setExtendDays] = useState(7);
  const [notes, setNotes] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [rowFeedback, setRowFeedback] = useState({});

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQ(filters.q);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.q]);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (debouncedQ) params.set("q", debouncedQ);
    if (filters.status !== "all") params.set("status", filters.status);
    if (filters.overdue) params.set("overdue", "true");
    return params.toString();
  }, [debouncedQ, filters.status, filters.overdue]);

  const load = () => {
    setError("");
    Promise.all([api(`/issues/all?${query}`), api("/issues/stats")])
      .then(([issueData, statData]) => {
        setIssues(issueData);
        setStats(statData);
      })
      .catch((err) => setError(err.message));
  };

  useEffect(() => { load(); }, [query]);

  const action = async (id, actionName, body = {}) => {
    setMessage("");
    setError("");
    setRowFeedback((prev) => ({ ...prev, [id]: null }));
    try {
      await api(`/issues/${id}/${actionName}`, { method: "PATCH", body });
      const msg = `Action '${actionName}' applied.`;
      setRowFeedback((prev) => ({ ...prev, [id]: { type: "success", text: msg } }));
      setMessage(`Action '${actionName}' applied successfully.`);
      setNotes(prev => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      load();
    } catch (err) {
      setRowFeedback((prev) => ({ ...prev, [id]: { type: "error", text: err.message } }));
    }
  };

  const approve = (issue) => action(issue._id, "approve", { loanDays: Number(loanDays), notes: notes[issue._id] });
  const reject = (issue) => action(issue._id, "reject", { notes: notes[issue._id] || "Rejected by library admin" });
  const extend = (issue) => action(issue._id, "extend", { days: Number(extendDays), notes: notes[issue._id] });
  const markReturned = (issue) => action(issue._id, "return", { notes: notes[issue._id] });
  const cancel = (issue) => action(issue._id, "cancel", { notes: notes[issue._id] || "Cancelled by library admin" });
  const updateFine = (issue, fineStatus) => action(issue._id, "fine", { fineStatus });

  if (!issues || !stats) return <Loading label="Loading issue requests" />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#2A2A28] tracking-tight">Issue Request Management</h2>
          <p className="text-xs sm:text-sm text-[#5A5A55] mt-1">Approve, reject, cancel, extend due dates, record book returns, and monitor overdue fines.</p>
        </div>
        <button className="btn-secondary shrink-0 py-2 px-3.5 shadow-sm text-xs font-bold" onClick={load}>
          <RefreshCw className="h-4 w-4 text-[#5A5A55]" /> Refresh
        </button>
      </div>

      {/* Modern Detailed Stats Row */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {/* Total */}
        <div className="card flex items-center justify-between gap-2 border-[#2A2A28]/10 bg-white p-3 sm:p-4 hover:shadow-md transition duration-200 min-w-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-bold text-[#5A5A55] uppercase tracking-wider truncate">Total</p>
            <p className="mt-1 text-xl sm:text-2xl font-extrabold text-[#2A2A28] tabular-nums">{stats.total}</p>
          </div>
          <div className="shrink-0 rounded-xl p-2 sm:p-2.5 bg-[#F5F1E6]/70 text-[#5A5A55] border border-[#2A2A28]/10">
            <Clock className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>

        {/* Pending */}
        <div className="card flex items-center justify-between gap-2 border-[#F5E01A]/50 bg-[#F5E01A]/30 p-3 sm:p-4 hover:shadow-md transition duration-200 min-w-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-bold text-[#6B5B00] uppercase tracking-wider truncate">Pending</p>
            <p className="mt-1 text-xl sm:text-2xl font-extrabold text-[#6B5B00] tabular-nums">{stats.pending}</p>
          </div>
          <div className="shrink-0 rounded-xl p-2 sm:p-2.5 bg-[#F5E01A]/30 text-[#6B5B00] border border-[#F5E01A]/50">
            <Timer className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>

        {/* Approved */}
        <div className="card flex items-center justify-between gap-2 border-[#6EC1FF]/35 bg-[#6EC1FF]/20 p-3 sm:p-4 hover:shadow-md transition duration-200 min-w-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-bold text-[#0369A1] uppercase tracking-wider truncate">Active / Out</p>
            <p className="mt-1 text-xl sm:text-2xl font-extrabold text-[#0369A1] tabular-nums">{stats.approved}</p>
          </div>
          <div className="shrink-0 rounded-xl p-2 sm:p-2.5 bg-[#6EC1FF]/20 text-[#0369A1] border border-[#6EC1FF]/35">
            <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>

        {/* Return Requests */}
        <div className="card flex items-center justify-between gap-2 border-[#E8C4FF]/60 bg-[#E8C4FF]/25 p-3 sm:p-4 hover:shadow-md transition duration-200 min-w-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-bold text-[#6B21A8] uppercase tracking-wider truncate">Return Req.</p>
            <p className="mt-1 text-xl sm:text-2xl font-extrabold text-[#6B21A8] tabular-nums">{stats.returnRequested}</p>
          </div>
          <div className="shrink-0 rounded-xl p-2 sm:p-2.5 bg-[#E8C4FF]/35 text-[#6B21A8] border border-[#E8C4FF]/60">
            <RotateCcw className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>

        {/* Overdue */}
        <div className="card flex items-center justify-between gap-2 border-[#FF7A5C]/30 bg-[#FF7A5C]/15 p-3 sm:p-4 hover:shadow-md transition duration-200 min-w-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-bold text-[#B42318] uppercase tracking-wider truncate">Overdue</p>
            <p className={`mt-1 text-xl sm:text-2xl font-extrabold text-[#B42318] tabular-nums ${stats.overdue > 0 ? "animate-pulse" : ""}`}>{stats.overdue}</p>
          </div>
          <div className="shrink-0 rounded-xl p-2 sm:p-2.5 bg-[#FF7A5C]/15 text-[#B42318] border border-[#FF7A5C]/30">
            <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>

        {/* Due Soon */}
        <div className="card flex items-center justify-between gap-2 border-[#F5E01A]/50 bg-[#F5E01A]/30 p-3 sm:p-4 hover:shadow-md transition duration-200 min-w-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-bold text-[#6B5B00] tracking-wider uppercase truncate">Due Soon</p>
            <p className="mt-1 text-xl sm:text-2xl font-extrabold text-[#6B5B00] tabular-nums">{stats.dueSoon}</p>
          </div>
          <div className="shrink-0 rounded-xl p-2 sm:p-2.5 bg-[#F5E01A]/30 text-[#6B5B00] border border-[#F5E01A]/50">
            <Clock className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>

        {/* Rejected */}
        <div className="card col-span-2 sm:col-span-1 flex items-center justify-between gap-2 border-[#2A2A28]/10 bg-white p-3 sm:p-4 hover:shadow-md transition duration-200 min-w-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-bold text-[#5A5A55] uppercase tracking-wider truncate">Rejected</p>
            <p className="mt-1 text-xl sm:text-2xl font-extrabold text-[#2A2A28] tabular-nums">{stats.rejected}</p>
          </div>
          <div className="shrink-0 rounded-xl p-2 sm:p-2.5 bg-[#F5F1E6]/70 text-[#5A5A55] border border-[#2A2A28]/10">
            <XCircle className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        </div>
      </div>

      {message && <div className="rounded-xl border border-[#8BD35F]/50 bg-[#8BD35F]/20 p-3.5 sm:p-4 text-xs sm:text-sm font-semibold text-[#2F6B1E] shadow-sm">{message}</div>}
      {error && <ErrorBox message={error} />}

      {/* Split Control & Lending Policy configurations */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-[2.2fr_1fr] min-w-0">
        {/* Filter Panel */}
        <div className="card min-w-0 space-y-4 shadow-sm border border-[#2A2A28]/10">
          <h3 className="text-xs font-extrabold text-[#2A2A28] uppercase tracking-wider">Filter Requests</h3>
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-[1.5fr_1.1fr_1fr_auto]">
            <div className="relative min-w-0">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5A5A55]" />
              <input className="input pl-9" placeholder="Search student, email, book, department" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
            </div>
            
            <select className="input font-medium min-w-0" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, overdue: false })}>
              <option value="all">All Statuses</option>
              <option value="pending">Pending Approval</option>
              <option value="approved">Approved / Active Loan</option>
              <option value="return_requested">Return Requested</option>
              <option value="rejected">Rejected / Cancelled</option>
              <option value="returned">Returned Successfully</option>
            </select>

            <label className="flex items-center justify-center gap-2 rounded-xl border border-[#2A2A28]/15 bg-white px-3 py-2 text-sm select-none cursor-pointer hover:bg-[#F5F1E6]/70 transition whitespace-nowrap">
              <input type="checkbox" className="rounded text-[#0369A1] focus:ring-[#8BD35F]/40" checked={filters.overdue} onChange={(e) => setFilters({ ...filters, overdue: e.target.checked, status: e.target.checked ? "approved" : filters.status })} />
              <span className="font-bold text-[#2A2A28]">Overdue Only</span>
            </label>

            <button className="btn-secondary w-full sm:w-auto font-bold text-xs" onClick={() => setFilters({ q: "", status: "all", overdue: false })}>Reset</button>
          </div>
        </div>

        {/* Global Policy Config */}
        <div className="card min-w-0 space-y-4 shadow-sm border border-[#2A2A28]/10 bg-white">
          <h3 className="text-xs font-extrabold text-[#2A2A28] uppercase tracking-wider">Lending Duration Policies</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <label className="block text-[10px] font-bold text-[#5A5A55] uppercase tracking-wider truncate">Default Issue</label>
              <div className="relative mt-1 flex items-center">
                <input className="input pr-11 font-bold text-[#2A2A28]" min="1" type="number" value={loanDays} onChange={(e) => setLoanDays(e.target.value)} />
                <span className="absolute right-2.5 text-[11px] font-bold text-[#5A5A55]">days</span>
              </div>
            </div>
            <div className="min-w-0">
              <label className="block text-[10px] font-bold text-[#5A5A55] uppercase tracking-wider truncate">Extension</label>
              <div className="relative mt-1 flex items-center">
                <input className="input pr-11 font-bold text-[#2A2A28]" min="1" type="number" value={extendDays} onChange={(e) => setExtendDays(e.target.value)} />
                <span className="absolute right-2.5 text-[11px] font-bold text-[#5A5A55]">days</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Issue Request Table Grid */}
      {issues.length ? (
        <div className="min-w-0 rounded-2xl border border-[#2A2A28]/10 bg-white shadow-[0_6px_18px_rgba(42,42,40,0.05)] overflow-hidden">
          <p className="border-b border-[#2A2A28]/10 bg-[#F5F1E6]/50 px-4 py-1.5 text-[11px] font-semibold text-[#5A5A55] md:hidden">
            Swipe table horizontally to see all columns &amp; actions →
          </p>
          <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1060px] text-left text-sm border-collapse">
            <thead className="border-b border-[#2A2A28]/10 bg-[#F5F1E6]/70 text-[11px] font-bold uppercase tracking-wider text-[#5A5A55]">
              <tr>
                <th className="px-4 py-3.5 whitespace-nowrap">Student / Account</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Requested Book</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Status</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Requested On</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Due Date & Fines</th>
                <th className="px-4 py-3.5 w-[300px] text-right whitespace-nowrap">Actions & Admin Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A28]/5">
              {issues.slice((Math.min(page, Math.max(1, Math.ceil(issues.length / pageSize))) - 1) * pageSize, Math.min(page, Math.max(1, Math.ceil(issues.length / pageSize))) * pageSize).map((issue) => (
                <tr className="align-middle transition hover:bg-[#F5F1E6]/40" key={issue._id}>
                  {/* Student */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 select-none ${getAvatarColor(issue.student?.name)}`}>
                        {getInitials(issue.student?.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#2A2A28] leading-tight">{issue.student?.name || "Unknown Student"}</p>
                        <p className="text-xs text-[#5A5A55] font-medium mt-0.5">{issue.student?.email || "No email provided"}</p>
                        {issue.student?.department && (
                          <span className="inline-flex mt-1 items-center gap-1 rounded bg-[#F5F1E6] px-1.5 py-0.5 text-[10px] font-bold text-[#5A5A55] border border-[#2A2A28]/10 uppercase">
                            <Tag className="h-2.5 w-2.5 text-[#5A5A55]" /> {issue.student.department}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Book */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-start gap-3">
                      <div className="h-9 w-9 rounded-xl bg-[#6EC1FF]/20 border border-[#6EC1FF]/35 flex items-center justify-center text-[#0369A1] shrink-0">
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#2A2A28] leading-tight line-clamp-2 max-w-[220px]">{issue.book?.title || "Unknown Book"}</p>
                        <p className="text-xs text-[#5A5A55] font-medium mt-0.5">{issue.book?.author || "Unknown Author"}</p>
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="flex flex-col items-start gap-1">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold leading-5 capitalize ${statusTone[issue.status] || "bg-[#F5F1E6] text-[#5A5A55]"}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${statusDot[issue.status] || "bg-[#5A5A55]"}`} />
                        {issue.status.replace("_", " ")}
                      </span>
                      {overdue(issue.dueDate) && issue.status === "approved" && (
                        <span className="inline-flex items-center gap-1 rounded bg-[#FF7A5C]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#B42318] border border-[#FF7A5C]/30">
                          <AlertCircle className="h-3 w-3" /> Overdue
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Requested On */}
                  <td className="px-4 py-3.5 text-xs font-semibold text-[#5A5A55] whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#5A5A55]/70" />
                      <span>{fmtDate(issue.createdAt)}</span>
                    </div>
                  </td>

                  {/* Due Date & Fines */}
                  <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                    {issue.status === "pending" || issue.status === "rejected" ? (
                      <span className="text-[#5A5A55]/80 font-medium italic">Pending Approval</span>
                    ) : (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 font-bold text-[#2A2A28]">
                          <Clock className="h-3.5 w-3.5 text-[#5A5A55]" />
                          <span>{fmtDate(issue.dueDate)}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <p className={`font-semibold inline-flex w-fit rounded px-1.5 py-0.5 ${issue.estimatedFine ? "bg-[#FF7A5C]/15 text-[#B42318] border border-[#FF7A5C]/30" : "bg-[#F5F1E6] text-[#5A5A55]"}`}>
                            Fine: Rs. {issue.estimatedFine || 0}
                          </p>
                          {(issue.estimatedFine > 0 || issue.fineAmount > 0) && (
                            <select
                              value={issue.fineStatus === "paid" || issue.fineStatus === "waived" ? issue.fineStatus : "pending"}
                              onChange={(e) => updateFine(issue, e.target.value)}
                              className="w-fit rounded border border-[#2A2A28]/15 bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#2A2A28] outline-none"
                            >
                              <option value="pending">Pending</option>
                              <option value="paid">Paid</option>
                              <option value="waived">Waived</option>
                            </select>
                          )}
                          <p className="text-[10px] text-[#5A5A55] font-semibold uppercase tracking-wider">
                            Renewals: {issue.renewalCount || 0}/2
                          </p>
                        </div>
                      </div>
                    )}
                  </td>

                  {/* Actions & Notes Combined */}
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col items-end gap-2">
                      {/* Compact Notes Input */}
                      <div className="relative w-full max-w-[280px]">
                        <FileText className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#5A5A55] pointer-events-none" />
                        <input
                          type="text"
                          className="input pl-8 py-1.5 text-xs placeholder:text-[#5A5A55]"
                          placeholder="Admin notes (for this action)..."
                          value={notes[issue._id] || ""}
                          onChange={(e) => setNotes({ ...notes, [issue._id]: e.target.value })}
                        />
                      </div>

                      {/* Action buttons list */}
                      <div className="flex flex-wrap gap-1.5 justify-end">
                        {issue.status === "pending" && (
                          <>
                            <button
                              onClick={() => approve(issue)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#2A2A28] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#2A2A28]/90 transition"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => reject(issue)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#FF7A5C]/30 bg-[#FF7A5C]/15 px-3 py-1.5 text-xs font-bold text-[#B42318] hover:bg-[#FF7A5C]/25 transition"
                            >
                              <XCircle className="h-3.5 w-3.5" /> Reject
                            </button>
                            <button
                              onClick={() => cancel(issue)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#2A2A28]/10 bg-[#F5F1E6]/70 px-3 py-1.5 text-xs font-bold text-[#5A5A55] hover:bg-[#F5F1E6] transition"
                            >
                              <Undo2 className="h-3.5 w-3.5" /> Cancel
                            </button>
                          </>
                        )}
                        
                        {["approved", "return_requested"].includes(issue.status) && (
                          <>
                            {issue.status === "approved" && (
                              <button
                                onClick={() => extend(issue)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#E8C4FF]/50 bg-[#E8C4FF]/30 px-3 py-1.5 text-xs font-bold text-[#6B21A8] hover:bg-[#E8C4FF]/50 transition"
                              >
                                Extend {extendDays}d
                              </button>
                            )}
                            <button
                              onClick={() => markReturned(issue)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#2F6B1E] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#245316] transition"
                            >
                              Mark Returned
                            </button>
                          </>
                        )}

                        {["returned", "rejected"].includes(issue.status) && (
                          <span className="text-xs text-[#5A5A55] font-medium italic select-none">
                            {issue.notes ? `"${issue.notes}"` : "Completed / No active actions"}
                          </span>
                        )}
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 border-t border-[#2A2A28]/10 bg-[#F5F1E6]/60 px-4 py-3 text-xs font-semibold text-[#5A5A55]">
            <span>
              Showing {(Math.min(page, Math.max(1, Math.ceil(issues.length / pageSize))) - 1) * pageSize + 1}–{Math.min(Math.min(page, Math.max(1, Math.ceil(issues.length / pageSize))) * pageSize, issues.length)} of {issues.length} requests
            </span>
            <div className="flex items-center gap-2">
              <button
                className="inline-flex items-center gap-1 rounded-lg border border-[#2A2A28]/15 bg-white px-2.5 py-1.5 text-[#2A2A28] disabled:opacity-40"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <span className="text-[#2A2A28]">Page {Math.min(page, Math.max(1, Math.ceil(issues.length / pageSize)))} / {Math.max(1, Math.ceil(issues.length / pageSize))}</span>
              <button
                className="inline-flex items-center gap-1 rounded-lg border border-[#2A2A28]/15 bg-white px-2.5 py-1.5 text-[#2A2A28] disabled:opacity-40"
                disabled={page >= Math.max(1, Math.ceil(issues.length / pageSize))}
                onClick={() => setPage((p) => Math.min(Math.max(1, Math.ceil(issues.length / pageSize)), p + 1))}
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <Empty title="No issue requests match" text="Try clearing search keywords, filters, or wait for student requests to arrive." />
      )}
    </div>
  );
};

export default AdminIssues;
