import { useEffect, useState } from "react";
import { BookOpen, Clock, Sparkles, Target, Timer, Bell, ArrowRight, Calendar, Award, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";
import { Empty, ErrorBox, Loading } from "../components/State";
import { fmtDate } from "../utils/format";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState({ issues: [], roadmaps: [], notifications: [], reservations: [], recommendations: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    Promise.all([
      api("/issues/my"),
      api("/roadmaps/my"),
      api("/notifications"),
      api("/reservations/my"),
      api("/recommendations/books")
    ])
      .then(([issues, roadmaps, notifications, reservations, recommendations]) =>
        setData({
          issues,
          roadmaps,
          notifications,
          reservations,
          recommendations: recommendations.recommendations || []
        })
      )
      .catch((err) => setError(err.message || "Failed to load dashboard data."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <Loading label="Loading your dashboard" />;
  const active = data.issues.filter((i) => ["approved", "return_requested"].includes(i.status));

  const getDueStatus = (issue) => {
    if (issue.status === "return_requested") {
      return { label: "Return pending", style: "bg-[#E8C4FF]/35 border-[#E8C4FF] text-[#2A2A28]" };
    }
    if (!issue.dueDate) {
      return { label: "No due date", style: "bg-[#F5F1E6]/70 border-[#2A2A28]/10 text-[#5A5A55]" };
    }
    const due = new Date(issue.dueDate);
    if (Number.isNaN(due.getTime())) {
      return { label: "No due date", style: "bg-[#F5F1E6]/70 border-[#2A2A28]/10 text-[#5A5A55]" };
    }
    const today = new Date();
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { label: "Overdue", style: "bg-[#FF7A5C]/15 border-[#FF7A5C]/30 text-[#B42318]" };
    if (diffDays === 0) return { label: "Due today", style: "bg-[#F5E01A]/30 border-[#E5C800]/50 text-[#6B5B00]" };
    if (diffDays <= 3) return { label: `Due in ${diffDays}d`, style: "bg-[#F5E01A]/30 border-[#F5E01A]/50 text-[#6B5B00]" };
    return { label: `Due in ${diffDays}d`, style: "bg-[#F5F1E6]/70 border-[#2A2A28]/10 text-[#5A5A55]" };
  };

  return (
    <div className="space-y-6">
      {/* Welcome Greeting Banner */}
      <div
        className="rounded-2xl bg-[#2A2A28] p-5 sm:p-7 text-[#F5F1E6] shadow-[0_10px_28px_rgba(42,42,40,0.12)] relative overflow-hidden"
        style={{
          backgroundColor: "#2A2A28",
          backgroundImage:
            "radial-gradient(circle at 92% 18%, rgba(139, 211, 95, 0.24) 0%, transparent 42%), radial-gradient(circle at 75% 110%, rgba(245, 224, 26, 0.16) 0%, transparent 38%)",
        }}
      >
        <div className="relative space-y-2">
          <span className="inline-block rounded-full bg-[#F5E01A] px-3 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#2A2A28]">
            CampusShelf Student
          </span>
          <h2 className="text-xl font-extrabold sm:text-3xl tracking-tight text-white">
            {user?.loginCount === 1 ? `Welcome, ${user?.name || "Student"}!` : `Welcome back, ${user?.name || "Student"}!`}
          </h2>
          <p className="max-w-xl text-xs sm:text-sm text-[#F5F1E6]/80 leading-relaxed">
            Manage your borrowed books, follow guided skill roadmaps, and explore personalized reading recommendations.
          </p>
        </div>
      </div>

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#2A2A28]">Your Academic Activity</h2>
          <p className="text-sm text-[#5A5A55] font-medium">Real-time status of your books, roadmaps, and alerts.</p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-xl border border-[#2A2A28]/15 bg-white px-4 py-2 text-sm font-semibold text-[#2A2A28] shadow-sm transition hover:bg-[#F5E01A]/35"
          onClick={load}
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {error && <ErrorBox message={error} />}

      {/* Grid of Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <StatCard label="Active Books" value={active.length} icon={BookOpen} tone="blue" />
        <StatCard label="Pending" value={data.issues.filter((i) => i.status === "pending").length} icon={Clock} tone="amber" />
        <StatCard label="Reservations" value={data.reservations.filter((r) => r.status === "active").length} icon={Timer} tone="teal" />
        <StatCard label="Roadmaps" value={data.roadmaps.length} icon={Target} tone="blue" />
        <StatCard label="Unread Alerts" value={data.notifications.filter((n) => !n.read).length} icon={Sparkles} tone="rose" className="col-span-2 lg:col-span-1" />
      </div>

      {/* 3-Column Actions Section */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
        {/* Issued Books */}
        <section className="rounded-2xl border border-[#2A2A28]/10 bg-white p-4 sm:p-5 shadow-[0_6px_18px_rgba(42,42,40,0.05)] flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-[#2A2A28]/10 pb-3">
              <h2 className="font-bold text-[#2A2A28] flex items-center gap-2 text-sm">
                <BookOpen className="h-4 w-4 shrink-0 text-[#0369A1]" /> Current Issued Books
              </h2>
              <Link className="shrink-0 text-xs font-bold text-[#0369A1] hover:underline" to="/issued">View All</Link>
            </div>
            <div className="mt-4 space-y-3">
              {active.length ? active.map((issue) => {
                const dueStatus = getDueStatus(issue);
                return (
                  <div className={`rounded-xl border p-3 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 transition hover:shadow-sm ${dueStatus.style}`} key={issue._id}>
                    <div className="min-w-0">
                      <p className="font-bold text-[#2A2A28] truncate text-sm">{issue.book?.title}</p>
                      <p className="text-xs text-[#5A5A55] mt-1 flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 shrink-0" /> Due {fmtDate(issue.dueDate)}
                      </p>
                    </div>
                    <span className="self-start rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase shrink-0 bg-white shadow-sm border border-[#2A2A28]/10">
                      {dueStatus.label}
                    </span>
                  </div>
                );
              }) : <Empty title="No active books" text="Browse the catalog and borrow books to start reading." />}
            </div>
          </div>
        </section>

        {/* Roadmap Progress */}
        <section className="rounded-2xl border border-[#2A2A28]/10 bg-white p-4 sm:p-5 shadow-[0_6px_18px_rgba(42,42,40,0.05)] flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center justify-between border-b border-[#2A2A28]/10 pb-3">
              <h2 className="font-bold text-[#2A2A28] flex items-center gap-2 text-sm">
                <Target className="h-4 w-4 text-[#4D8B2A]" /> Latest Roadmaps
              </h2>
              <Link className="text-xs font-bold text-[#0369A1] hover:underline" to="/progress">Track</Link>
            </div>
            <div className="mt-4 space-y-4">
              {data.roadmaps.slice(0, 3).map((roadmap) => (
                <div key={roadmap._id} className="space-y-1.5 p-1">
                  <div className="flex justify-between text-xs font-semibold text-[#2A2A28]">
                    <span className="truncate pr-2">{roadmap.skill}</span>
                    <span className="text-[#2F6B1E] shrink-0 font-bold">{roadmap.progress}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#F5F1E6] overflow-hidden">
                    <div className="h-2.5 rounded-full bg-[#8BD35F] transition-all duration-300" style={{ width: `${roadmap.progress}%` }} />
                  </div>
                </div>
              ))}
              {!data.roadmaps.length && <Empty title="No roadmaps yet" text="Generate roadmaps in the Roadmap section." />}
            </div>
          </div>
        </section>

        {/* Unread Alerts */}
        <section className="rounded-2xl border border-[#2A2A28]/10 bg-white p-4 sm:p-5 shadow-[0_6px_18px_rgba(42,42,40,0.05)] flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-[#2A2A28]/10 pb-3">
              <h2 className="font-bold text-[#2A2A28] flex items-center gap-2 text-sm">
                <Bell className="h-4 w-4 shrink-0 text-[#B42318]" /> Unread Alerts
              </h2>
              <Link className="shrink-0 text-xs font-bold text-[#0369A1] hover:underline" to="/notifications">Open</Link>
            </div>
            <div className="mt-4 space-y-3">
              {data.notifications.filter((n) => !n.read).slice(0, 3).map((n) => (
                <div className="rounded-xl border border-[#F5E01A]/50 bg-[#F5E01A]/20 p-3 relative overflow-hidden transition hover:bg-[#F5E01A]/30" key={n._id}>
                  <p className="font-bold text-xs text-[#2A2A28]">{n.title}</p>
                  <p className="text-xs text-[#5A5A55] mt-1 line-clamp-2">{n.message}</p>
                </div>
              ))}
              {!data.notifications.filter((n) => !n.read).length && <Empty title="No unread alerts" text="You've read all alerts." />}
            </div>
          </div>
        </section>
      </div>

      {/* 2-Column Actions Section */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        {/* Reservations Waitlist */}
        <section className="rounded-2xl border border-[#2A2A28]/10 bg-white p-4 sm:p-5 shadow-[0_6px_18px_rgba(42,42,40,0.05)] min-w-0">
          <div className="flex items-center justify-between gap-2 border-b border-[#2A2A28]/10 pb-3">
            <h2 className="font-bold text-[#2A2A28] flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 shrink-0 text-[#5A5A55]" /> Reservations Waitlist
            </h2>
            <Link className="shrink-0 text-xs font-bold text-[#0369A1] hover:underline" to="/my-reservations">Manage</Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.reservations.filter((r) => r.status === "active").slice(0, 3).map((r) => (
              <div className="rounded-xl border border-[#2A2A28]/10 bg-[#F5F1E6]/40 p-3 flex justify-between items-center gap-2 hover:bg-[#F5F1E6]/70 transition" key={r._id}>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#2A2A28] truncate text-sm">{r.book?.title}</p>
                  <p className="text-xs text-[#5A5A55] mt-0.5 truncate">Author: {r.book?.author}</p>
                </div>
                <span className="rounded-lg bg-[#E8C4FF]/60 px-2.5 py-1 text-xs font-bold text-[#2A2A28] shrink-0">
                  Queue #{r.queuePosition}
                </span>
              </div>
            ))}
            {!data.reservations.filter((r) => r.status === "active").length && <Empty title="No active reservations" text="Reserve books that are currently checked out." />}
          </div>
        </section>

        {/* Recommended Books */}
        <section className="rounded-2xl border border-[#2A2A28]/10 bg-white p-4 sm:p-5 shadow-[0_6px_18px_rgba(42,42,40,0.05)] min-w-0">
          <div className="flex items-center justify-between gap-2 border-b border-[#2A2A28]/10 pb-3">
            <h2 className="font-bold text-[#2A2A28] flex items-center gap-2 text-sm">
              <Award className="h-4 w-4 shrink-0 text-[#C7AC00]" /> Recommended Books
            </h2>
            <Link className="shrink-0 text-xs font-bold text-[#0369A1] hover:underline" to="/recommendations">Explore</Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.recommendations.slice(0, 3).map((book) => (
              <Link
                to={`/books/${book._id}`}
                className="rounded-xl border border-[#2A2A28]/10 bg-[#F5F1E6]/40 p-3 hover:border-[#2A2A28]/25 hover:bg-[#F5F1E6]/80 transition flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 sm:gap-3"
                key={book._id}
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#2A2A28] text-sm truncate">{book.title}</p>
                  <p className="text-xs text-[#5A5A55] mt-1 line-clamp-1 italic">"{book.reason}"</p>
                </div>
                <span className="self-start max-w-[140px] truncate rounded-full bg-[#6EC1FF]/25 px-2.5 py-0.5 text-[10px] font-bold text-[#0369A1] shrink-0">
                  {book.category}
                </span>
              </Link>
            ))}
            {!data.recommendations.length && <Empty title="No recommendations yet" text="Refine your interests in profile to start." />}
          </div>
        </section>
      </div>
    </div>
  );
};

export default StudentDashboard;
