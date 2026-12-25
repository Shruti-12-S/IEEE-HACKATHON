import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, BarChart3, Bell, BookMarked, BookOpen, CheckCircle2, Clock, LibraryBig, RefreshCw, Users, XCircle, X } from "lucide-react";
import { api } from "../api/client";
import StatCard from "../components/StatCard";
import { Empty, ErrorBox, Loading } from "../components/State";
import { fmtDate } from "../utils/format";

const colors = ["#0369A1", "#5FA83A", "#E5C800", "#FF7A5C", "#9F7AEA", "#6EC1FF", "#475569", "#8BD35F"];

const getInitials = (name) => {
  if (!name) return "?";
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
};

const getAvatarColor = (name) => {
  if (!name) return "bg-[#F5F1E6]/70 text-[#5A5A55]";
  const avatarColors = [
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
  const index = Math.abs(hash) % avatarColors.length;
  return avatarColors[index];
};

const formatChartLabel = (val = "") => {
  const s = String(val).replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return s.length > 13 ? `${s.slice(0, 12)}…` : s;
};

const MiniList = ({ title, children, to, actionLabel }) => (
  <section className="card min-w-0 flex flex-col justify-between overflow-hidden">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A2A28]/10 pb-3">
        <h2 className="font-bold text-[#2A2A28] text-sm">{title}</h2>
        {to && <Link className="shrink-0 text-xs font-bold text-[#0369A1] hover:underline" to={to}>{actionLabel || "View all"}</Link>}
      </div>
      <div className="mt-4 space-y-3">{children}</div>
    </div>
  </section>
);

const AdminDashboard = () => {
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [itemFeedback, setItemFeedback] = useState({});

  const setFeedback = (id, type, text) => {
    setItemFeedback((prev) => ({ ...prev, [id]: { type, text } }));
  };

  const load = () => {
    setError("");
    api("/reports/admin").then(setReport).catch((err) => setError(err.message));
  };

  useEffect(() => { load(); }, []);
  if (!report && !error) return <Loading label="Loading admin dashboard" />;

  const issueAction = async (id, action) => {
    setMessage("");
    setError("");
    setFeedback(id, "loading", "");
    try {
      await api(`/issues/${id}/${action}`, { method: "PATCH" });
      const msg = action === "approve" ? "Issue request approved successfully." : "Issue request rejected.";
      setFeedback(id, "success", msg);
      setMessage(msg);
      load();
    } catch (err) {
      setFeedback(id, "error", err.message);
    }
  };

  const markReturned = async (id) => {
    setMessage("");
    setError("");
    setFeedback(id, "loading", "");
    try {
      await api(`/issues/${id}/return`, { method: "PATCH" });
      setFeedback(id, "success", "Marked as returned.");
      setMessage("Book marked as returned successfully.");
      load();
    } catch (err) {
      setFeedback(id, "error", err.message);
    }
  };

  const fulfillReservation = async (id) => {
    setMessage("");
    setError("");
    setFeedback(id, "loading", "");
    try {
      await api(`/reservations/${id}/fulfill`, { method: "PATCH" });
      setFeedback(id, "success", "Reservation fulfilled.");
      setMessage("Reservation fulfilled successfully.");
      load();
    } catch (err) {
      setFeedback(id, "error", err.message || "Could not fulfill reservation.");
    }
  };

  const sendReminder = async (id) => {
    setMessage("");
    setError("");
    setFeedback(id, "loading", "");
    try {
      const res = await api(`/issues/${id}/remind`, { method: "POST" });
      setFeedback(id, "success", res.message || "Reminder sent.");
      setMessage(res.message || "Overdue reminder sent.");
      load();
    } catch (err) {
      setFeedback(id, "error", err.message || "Failed to send reminder.");
    }
  };

  if (error && !report) return <ErrorBox message={error} />;

  const inventoryChart = [
    { label: "Available", value: report.availableCopies },
    { label: "Issued", value: report.issuedCopies }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div
        className="rounded-2xl bg-[#2A2A28] p-5 sm:p-7 text-[#F5F1E6] shadow-[0_10px_28px_rgba(42,42,40,0.12)] relative overflow-hidden"
        style={{
          backgroundColor: "#2A2A28",
          backgroundImage:
            "radial-gradient(circle at 92% 18%, rgba(139, 211, 95, 0.22) 0%, transparent 42%), radial-gradient(circle at 75% 110%, rgba(245, 224, 26, 0.16) 0%, transparent 38%)",
        }}
      >
        <div className="relative space-y-2">
          <span className="inline-block rounded-full bg-[#8BD35F] px-3 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#2A2A28]">
            CampusShelf Admin
          </span>
          <h2 className="text-xl font-extrabold sm:text-3xl tracking-tight text-white">
            Operations Control Center
          </h2>
          <p className="max-w-xl text-xs sm:text-sm text-[#F5F1E6]/80 leading-relaxed">
            Monitor live library activity, approve student checkouts, track overdue fines, and review campus utilization reports.
          </p>
        </div>
      </div>

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#2A2A28]">Live Overview</h2>
          <p className="text-sm text-[#5A5A55] font-medium">Real-time status updates and action items.</p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-xl border border-[#2A2A28]/15 bg-white px-4 py-2 text-sm font-semibold text-[#2A2A28] shadow-sm transition hover:bg-[#F5E01A]/35"
          onClick={load}
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* Success Alert Banner */}
      {message && (
        <div className="flex items-center justify-between rounded-xl bg-[#8BD35F]/20 border border-[#8BD35F]/40 p-4 text-[#2F6B1E] shadow-sm transition-all duration-300">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2F6B1E]" />
            <p className="text-sm font-semibold">{message}</p>
          </div>
          <button onClick={() => setMessage("")} aria-label="Dismiss message" className="text-[#2F6B1E]/70 hover:text-[#2F6B1E]">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Error Alert Banner */}
      {error && (
        <div className="flex items-center justify-between rounded-xl bg-[#FF7A5C]/15 border border-[#FF7A5C]/30 p-4 text-[#B42318] shadow-sm transition-all duration-300">
          <div className="flex items-center gap-3">
            <XCircle className="h-5 w-5 shrink-0 text-[#B42318]" />
            <p className="text-sm font-semibold">{error}</p>
          </div>
          <button onClick={() => setError("")} aria-label="Dismiss error" className="text-[#B42318]/70 hover:text-[#B42318]">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Grid of Statistics Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Book Titles" value={report.totalBooks} icon={BookOpen} tone="blue" />
        <StatCard label="Total Copies" value={report.totalCopies} icon={LibraryBig} tone="teal" />
        <StatCard label="Issued Books" value={report.issuedBooks} icon={BarChart3} tone="teal" />
        <StatCard label="Overdue" value={report.overdueBooks} icon={Clock} tone="rose" />
        <StatCard label="Students" value={report.activeStudents} icon={Users} tone="amber" />
        <StatCard label="Reservations" value={report.activeReservations} icon={BookMarked} tone="blue" />
      </div>

      {/* Action alerts cards grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#2A2A28]/10 bg-white p-3.5 sm:p-5 shadow-[0_6px_18px_rgba(42,42,40,0.05)] flex flex-col justify-between border-l-4 border-l-[#0369A1] min-w-0">
          <div>
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#5A5A55] leading-tight">Pending Approvals</p>
            <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#2A2A28] tabular-nums">{report.pendingRequests}</p>
          </div>
          <Link className="mt-2.5 sm:mt-3 text-[11px] sm:text-xs font-bold text-[#0369A1] hover:underline" to="/admin/issues">Review requests →</Link>
        </div>
        <div className="rounded-2xl border border-[#2A2A28]/10 bg-white p-3.5 sm:p-5 shadow-[0_6px_18px_rgba(42,42,40,0.05)] flex flex-col justify-between border-l-4 border-l-[#E5C800] min-w-0">
          <div>
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#5A5A55] leading-tight">Low-stock titles</p>
            <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#2A2A28] tabular-nums">{report.lowStockCount}</p>
          </div>
          <Link className="mt-2.5 sm:mt-3 text-[11px] sm:text-xs font-bold text-[#0369A1] hover:underline" to="/admin/books">Manage inventory →</Link>
        </div>
        <div className="rounded-2xl border border-[#2A2A28]/10 bg-white p-3.5 sm:p-5 shadow-[0_6px_18px_rgba(42,42,40,0.05)] flex flex-col justify-between border-l-4 border-l-[#FF7A5C] min-w-0">
          <div>
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#5A5A55] leading-tight">Unavailable titles</p>
            <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#B42318] tabular-nums">{report.unavailableCount}</p>
          </div>
          <Link className="mt-2.5 sm:mt-3 text-[11px] sm:text-xs font-bold text-[#0369A1] hover:underline" to="/admin/reservations">Check reservations →</Link>
        </div>
        <div className="rounded-2xl border border-[#2A2A28]/10 bg-white p-3.5 sm:p-5 shadow-[0_6px_18px_rgba(42,42,40,0.05)] flex flex-col justify-between border-l-4 border-l-[#8BD35F] min-w-0">
          <div>
            <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#5A5A55] leading-tight">New this week</p>
            <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#2F6B1E] tabular-nums">{report.newStudentsThisWeek}</p>
          </div>
          <p className="mt-2.5 sm:mt-3 text-[11px] sm:text-xs text-[#5A5A55] font-semibold">Avg rating: {report.averageRating?.toFixed(1) || "0.0"}/5.0</p>
        </div>
      </div>

      {/* Main Analytics charts */}
      <div className="grid gap-4 sm:gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="card h-72 sm:h-80 min-w-0 overflow-hidden">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-[#2A2A28] text-sm">Library Borrow Overview</h2>
            <Link className="shrink-0 text-xs font-bold text-[#0369A1] hover:underline" to="/admin/reports">Full reports</Link>
          </div>
          <ResponsiveContainer width="100%" height="84%">
            <BarChart data={report.chart} margin={{ top: 18, right: 8, left: -16, bottom: 16 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E1D8" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#5A5A55" }} interval={0} angle={-20} textAnchor="end" height={40} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#5A5A55" }} />
              <Tooltip />
              <Bar dataKey="value" fill="#0369A1" radius={[6, 6, 0, 0]}>
                <LabelList dataKey="value" position="top" style={{ fontSize: 10, fill: "#2A2A28", fontWeight: 700 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className="card h-72 sm:h-80 min-w-0 overflow-hidden">
          <h2 className="mb-3 font-bold text-[#2A2A28] text-sm">Inventory Distribution</h2>
          {inventoryChart.some((i) => i.value > 0) ? (
            <ResponsiveContainer width="100%" height="84%">
              <PieChart>
                <Pie data={inventoryChart} dataKey="value" nameKey="label" outerRadius={56} innerRadius={28} paddingAngle={3} label>
                  {inventoryChart.map((entry, index) => <Cell key={entry.label} fill={colors[index]} />)}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[80%] items-center justify-center text-sm text-[#5A5A55]">No inventory data yet</div>
          )}
        </section>
      </div>

      {/* Category and request trends */}
      <div className="grid gap-4 sm:gap-6 xl:grid-cols-2">
        <section className="card h-72 sm:h-80 min-w-0 overflow-hidden">
          <h2 className="mb-3 font-bold text-[#2A2A28] text-sm">Books by Course Category</h2>
          {report.categoryDistribution?.length ? (
            <ResponsiveContainer width="100%" height="84%">
              <AreaChart data={report.categoryDistribution} margin={{ top: 18, right: 10, left: -16, bottom: 20 }}>
                <defs>
                  <linearGradient id="colorCategory" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8BD35F" stopOpacity={0.45}/>
                    <stop offset="95%" stopColor="#8BD35F" stopOpacity={0.04}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E1D8" />
                <XAxis dataKey="label" tickFormatter={formatChartLabel} tick={{ fontSize: 10, fill: "#5A5A55" }} interval={0} angle={-20} textAnchor="end" height={48} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#5A5A55" }} />
                <Tooltip />
                <Area dataKey="value" stroke="#4D8B2A" fill="url(#colorCategory)" strokeWidth={2.5}>
                  <LabelList dataKey="value" position="top" style={{ fontSize: 10, fill: "#2A2A28", fontWeight: 700 }} />
                </Area>
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[80%] items-center justify-center text-sm text-[#5A5A55]">No categories yet</div>
          )}
        </section>

        <section className="card h-72 sm:h-80 min-w-0 overflow-hidden">
          <h2 className="mb-3 font-bold text-[#2A2A28] text-sm">Request Status Distribution</h2>
          {report.requestStatusDistribution?.length ? (
            <ResponsiveContainer width="100%" height="84%">
              <BarChart data={report.requestStatusDistribution.map((d) => ({ ...d, label: formatChartLabel(d.label) }))} margin={{ top: 18, right: 8, left: -16, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E1D8" />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#5A5A55" }} interval={0} angle={-15} textAnchor="end" height={38} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#5A5A55" }} />
                <Tooltip />
                <Bar dataKey="value" fill="#5FA83A" radius={[6, 6, 0, 0]}>
                  <LabelList dataKey="value" position="top" style={{ fontSize: 10, fill: "#2A2A28", fontWeight: 700 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[80%] items-center justify-center text-sm text-[#5A5A55]">No issue requests yet</div>
          )}
        </section>
      </div>

      {/* Operations action columns */}
      <div className="grid gap-4 sm:gap-6 xl:grid-cols-3">
        {/* Pending approvals */}
        <MiniList title="Pending Issue Requests" to="/admin/issues" actionLabel="Reviews panel">
          {report.pendingIssueRequests.length ? report.pendingIssueRequests.map((issue) => (
            <div className="rounded-xl border border-[#2A2A28]/10 bg-white p-3.5 hover:shadow-sm transition duration-200 flex flex-col justify-between gap-3" key={issue._id}>
              <div className="flex items-start gap-3">
                <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 select-none ${getAvatarColor(issue.student?.name)}`}>
                  {getInitials(issue.student?.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#2A2A28] text-xs truncate" title={issue.book?.title}>{issue.book?.title || "Unknown Book"}</p>
                  <p className="text-[11px] text-[#5A5A55] mt-0.5 truncate">{issue.student?.name || "Unknown Student"} • {issue.student?.department || "General"}</p>
                </div>
              </div>
              <div className="flex gap-2 justify-end border-t border-[#2A2A28]/10 pt-2.5">
                <button 
                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1 rounded-lg bg-[#2F6B1E] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#245316] transition" 
                  onClick={() => issueAction(issue._id, "approve")}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                </button>
                <button 
                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1 rounded-lg border border-[#FF7A5C]/30 bg-[#FF7A5C]/15 px-3 py-1.5 text-xs font-bold text-[#B42318] hover:bg-[#FF7A5C]/25 transition" 
                  onClick={() => issueAction(issue._id, "reject")}
                >
                  <XCircle className="h-3.5 w-3.5" /> Reject
                </button>
              </div>
              {itemFeedback[issue._id]?.text && (
                <p
                  className={`mt-2 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
                    itemFeedback[issue._id].type === "error"
                      ? "border border-[#FF7A5C]/40 bg-[#FF7A5C]/15 text-[#B42318]"
                      : "border border-[#8BD35F]/50 bg-[#8BD35F]/20 text-[#2F6B1E]"
                  }`}
                >
                  {itemFeedback[issue._id].text}
                </p>
              )}
            </div>
          )) : <Empty title="All requests cleared" text="No new pending approvals." />}
        </MiniList>

        {/* Overdue watch list */}
        <MiniList title="Overdue Alert List" to="/admin/overdue" actionLabel="Overdue monitor">
          {report.overdueIssueList.length ? report.overdueIssueList.map((issue) => (
            <div className="rounded-xl border border-[#FF7A5C]/30 bg-[#FF7A5C]/15 p-3 hover:bg-[#FF7A5C]/15 transition flex flex-col justify-between" key={issue._id}>
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B42318] animate-pulse" />
                <div className="min-w-0">
                  <p className="font-bold text-[#2A2A28] text-sm truncate">{issue.book?.title}</p>
                  <p className="text-xs text-[#B42318] mt-0.5 font-semibold">
                    {issue.student?.name} • {issue.daysOverdue} days overdue
                  </p>
                  <p className="text-[10px] text-[#5A5A55] mt-0.5">Due {fmtDate(issue.dueDate)}</p>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#2A2A28]/15 bg-[#F5E01A]/45 py-1.5 px-2.5 text-xs font-bold text-[#2A2A28] hover:bg-[#F5E01A]/75 transition"
                  onClick={() => sendReminder(issue._id)}
                >
                  <Bell className="h-3.5 w-3.5" /> Remind
                </button>
                <button
                  className="flex-1 rounded-lg bg-[#2A2A28] py-1.5 px-2.5 text-xs font-bold text-white hover:bg-[#2A2A28]/90 transition"
                  onClick={() => markReturned(issue._id)}
                >
                  Mark Returned
                </button>
              </div>
              {itemFeedback[issue._id]?.text && (
                <p
                  className={`mt-2 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
                    itemFeedback[issue._id].type === "error"
                      ? "border border-[#FF7A5C]/40 bg-[#FF7A5C]/15 text-[#B42318]"
                      : "border border-[#8BD35F]/50 bg-[#8BD35F]/20 text-[#2F6B1E]"
                  }`}
                >
                  {itemFeedback[issue._id].text}
                </p>
              )}
            </div>
          )) : <Empty title="Overdues are clear" text="All borrows are on schedule." />}
        </MiniList>

        {/* Reservations queue */}
        <MiniList title="Reservation Queue Tracker" to="/admin/reservations" actionLabel="Queue builder">
          {report.activeReservationList.length ? report.activeReservationList.map((reservation) => {
            const noCopies = (reservation.book?.availableCopies ?? 0) < 1;
            const fb = itemFeedback[reservation._id];
            return (
              <div className="rounded-xl border border-[#2A2A28]/10 bg-white p-3 transition flex flex-col justify-between" key={reservation._id}>
                <div className="min-w-0">
                  <p className="font-bold text-[#2A2A28] text-sm truncate">{reservation.book?.title}</p>
                  <p className="text-xs text-[#5A5A55] mt-0.5">{reservation.student?.name} • Queue Position #{reservation.queuePosition}</p>
                  <p className={`text-[11px] font-semibold mt-1 ${noCopies ? "text-[#B42318]" : "text-[#2F6B1E]"}`}>
                    Available inventory: {reservation.book?.availableCopies ?? 0} / {reservation.book?.totalCopies ?? 0} copies
                  </p>
                </div>
                <button
                  className={`mt-3 py-1.5 px-3 rounded-xl text-xs font-bold transition ${
                    noCopies
                      ? "border border-[#FF7A5C]/40 bg-[#FF7A5C]/10 text-[#B42318] hover:bg-[#FF7A5C]/20"
                      : "bg-[#2A2A28] text-white hover:bg-[#2A2A28]/90"
                  }`}
                  onClick={() => fulfillReservation(reservation._id)}
                >
                  Fulfill Reservation
                </button>
                {fb?.text && (
                  <p
                    className={`mt-2 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
                      fb.type === "error"
                        ? "border border-[#FF7A5C]/40 bg-[#FF7A5C]/15 text-[#B42318]"
                        : "border border-[#8BD35F]/50 bg-[#8BD35F]/20 text-[#2F6B1E]"
                    }`}
                  >
                    {fb.text}
                  </p>
                )}
              </div>
            );
          }) : <Empty title="Reservation queue is empty" text="No students waiting for books." />}
        </MiniList>
      </div>

      {/* Inventory Health & Recent Logs */}
      <div className="grid gap-4 sm:gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <MiniList title="Inventory Health Tracker" to="/admin/books" actionLabel="Open inventory">
          {report.lowStockBooks.length ? report.lowStockBooks.map((book) => (
            <div className="flex items-center justify-between rounded-xl border border-[#2A2A28]/10 p-3 hover:bg-[#F5F1E6]/70 transition gap-2 min-w-0" key={book._id}>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-[#2A2A28] text-sm truncate">{book.title}</p>
                <p className="text-xs text-[#5A5A55] mt-0.5 truncate">{book.category} • Shelf: {book.shelfLocation || "None"}</p>
              </div>
              <span className={`shrink-0 rounded px-2.5 py-1 text-xs font-bold ${
                book.availableCopies === 0 ? "bg-[#FF7A5C]/15 text-[#B42318]" : "bg-[#F5E01A]/30 text-[#6B5B00]"
              }`}>
                {book.availableCopies} / {book.totalCopies}
              </span>
            </div>
          )) : <Empty title="Inventory healthy" text="No titles are currently running low." />}
        </MiniList>

        <MiniList title="Recent Library Logs">
          {report.recentIssueRequests.length ? report.recentIssueRequests.map((issue) => (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between rounded-xl border border-[#2A2A28]/10 p-3 hover:bg-[#F5F1E6]/70 transition gap-2 min-w-0" key={issue._id}>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-[#2A2A28] text-sm truncate">{issue.book?.title}</p>
                <p className="text-xs text-[#5A5A55] mt-0.5 truncate">{issue.student?.name} • Checked: {fmtDate(issue.createdAt)}</p>
              </div>
              <span className={`self-start sm:self-center shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                issue.status === 'approved' ? 'bg-[#8BD35F]/20 text-[#2F6B1E] border border-[#8BD35F]/40' :
                issue.status === 'pending' ? 'bg-[#F5E01A]/30 text-[#6B5B00] border border-[#F5E01A]/50' :
                'bg-[#F5F1E6]/70 text-[#5A5A55] border border-[#2A2A28]/10'
              }`}>
                {issue.status.replace("_", " ")}
              </span>
            </div>
          )) : <Empty title="No recent activity logged" text="Activity stats will populate as actions occur." />}
        </MiniList>
      </div>

      {/* Popular library assets */}
      <section className="card min-w-0 overflow-hidden">
        <h2 className="font-bold text-[#2A2A28] text-sm border-b border-[#2A2A28]/10 pb-3">Most Popular Books & Demand Analysis</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {report.popularBooks.map((book) => (
            <div className="rounded-xl border border-[#2A2A28]/10 p-3 hover:shadow-sm transition min-w-0" key={book._id}>
              <p className="font-bold text-[#2A2A28] text-sm truncate">{book.title}</p>
              <p className="text-xs text-[#5A5A55] mt-0.5 truncate">{book.author}</p>
              <div className="mt-2 flex flex-wrap justify-between items-center gap-1 text-xs text-[#5A5A55]">
                <span>{book.issueCount} borrows</span>
                <span className="font-bold text-[#2A2A28]">{book.averageRating?.toFixed(1) || "0.0"} / 5.0 ⭐</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
