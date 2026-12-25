import { useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, Search, ShieldOff, UserCheck, Users, AlertTriangle } from "lucide-react";
import { api } from "../api/client";
import StatCard from "../components/StatCard";
import { Empty, ErrorBox, Loading } from "../components/State";

const AdminStudents = () => {
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [rowFeedback, setRowFeedback] = useState({});

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const load = () => {
    setError("");
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("q", debouncedSearch);
    if (department) params.set("department", department);
    if (status !== "all") params.set("status", status);
    api(`/admin/students?${params}`)
      .then(setData)
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, [debouncedSearch, department, status]);

  const toggleStatus = async (student) => {
    setMessage("");
    setError("");
    setRowFeedback((prev) => ({ ...prev, [student._id]: null }));
    setBusyId(student._id);
    try {
      const next = !student.isActive;
      await api(`/admin/students/${student._id}/status`, {
        method: "PATCH",
        body: { isActive: next }
      });
      const msg = `${student.name}'s account is now ${next ? "active" : "deactivated"}.`;
      setRowFeedback((prev) => ({ ...prev, [student._id]: { type: "success", text: next ? "Account reactivated" : "Account deactivated" } }));
      setMessage(msg);
      load();
    } catch (err) {
      setRowFeedback((prev) => ({ ...prev, [student._id]: { type: "error", text: err.message } }));
    } finally {
      setBusyId(null);
    }
  };

  if (!data && !error) return <Loading label="Loading student directory" />;

  const students = data?.students || [];
  const activeCount = students.filter((s) => s.isActive).length;
  const overdueStudents = students.filter((s) => s.overdueCount > 0).length;
  const totalPendingFines = students.reduce((sum, s) => sum + (s.pendingFines || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-[#2A2A28]">Student Directory</h2>
          <p className="text-xs sm:text-sm text-[#5A5A55]">
            View registered students, loan activity, overdue risks, pending fines, and manage account access.
          </p>
        </div>
        <button
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#2A2A28]/15 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#2A2A28] shadow-sm transition hover:bg-[#F5E01A]/35"
          onClick={load}
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total Students" value={students.length} icon={Users} tone="blue" />
        <StatCard label="Active Accounts" value={activeCount} icon={UserCheck} tone="teal" />
        <StatCard label="With Overdue Books" value={overdueStudents} icon={AlertTriangle} tone="rose" />
        <StatCard label="Pending Fines (Rs.)" value={totalPendingFines} icon={CheckCircle2} tone="amber" />
      </div>

      {message && (
        <div className="rounded-xl border border-[#8BD35F]/60 bg-[#8BD35F]/20 px-4 py-3 text-sm font-semibold text-[#2A2A28]">
          {message}
        </div>
      )}
      {error && <ErrorBox message={error} />}

      <section className="rounded-2xl border border-[#2A2A28]/10 bg-white p-4 shadow-sm grid gap-3 md:grid-cols-[1.5fr_1fr_1fr_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5A5A55]" />
          <input
            className="input pl-9"
            placeholder="Search name, email, student ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input" value={department} onChange={(e) => setDepartment(e.target.value)}>
          <option value="">All departments</option>
          {(data?.departments || []).map((dept) => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All accounts</option>
          <option value="active">Active only</option>
          <option value="inactive">Deactivated only</option>
        </select>
        <button
          className="btn-secondary"
          onClick={() => { setSearch(""); setDepartment(""); setStatus("all"); }}
        >
          Clear
        </button>
      </section>

      {students.length ? (
        <div className="min-w-0 w-full overflow-x-auto rounded-2xl border border-[#2A2A28]/10 bg-white shadow-[0_6px_18px_rgba(42,42,40,0.05)]">
          <table className="w-full min-w-[920px] text-left text-sm border-collapse">
            <thead className="border-b border-[#2A2A28]/10 bg-[#F5F1E6]/70 text-[11px] font-bold uppercase tracking-wider text-[#5A5A55]">
              <tr>
                <th className="px-4 py-3.5 whitespace-nowrap">Student</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Department</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Active Loans</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Overdue</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Pending Fines</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Status</th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A28]/5">
              {students.map((student) => (
                <tr key={student._id} className="align-middle transition hover:bg-[#F5F1E6]/40">
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-[#2A2A28]">{student.name}</p>
                    <p className="text-xs text-[#5A5A55]">{student.email}</p>
                    {student.studentId && (
                      <span className="mt-1 inline-block rounded bg-[#F5F1E6] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#5A5A55]">
                        ID: {student.studentId}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#2A2A28] whitespace-nowrap">
                    {student.department || "General"}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="font-bold text-[#0369A1]">{student.activeLoans}</span>
                    <span className="ml-1 text-xs text-[#5A5A55]">({student.totalBorrowed} total)</span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {student.overdueCount > 0 ? (
                      <span className="inline-flex rounded-full bg-[#FF7A5C]/20 px-2.5 py-0.5 text-xs font-bold text-[#B42318]">
                        {student.overdueCount} overdue
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-[#5A5A55]">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {student.pendingFines > 0 ? (
                      <span className="font-bold text-[#B42318]">Rs. {student.pendingFines}</span>
                    ) : (
                      <span className="text-xs font-semibold text-[#2F6B1E]">Rs. 0</span>
                    )}
                    {student.paidOrWaivedFines > 0 && (
                      <p className="text-[11px] text-[#5A5A55]">Settled: Rs. {student.paidOrWaivedFines}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        student.isActive
                          ? "bg-[#8BD35F]/25 text-[#2F6B1E]"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${student.isActive ? "bg-[#5FA83A]" : "bg-slate-500"}`} />
                      {student.isActive ? "Active" : "Deactivated"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="flex flex-col items-end gap-1.5">
                      <button
                        disabled={busyId === student._id}
                        onClick={() => toggleStatus(student)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
                          student.isActive
                            ? "border border-[#FF7A5C]/40 bg-[#FF7A5C]/10 text-[#B42318] hover:bg-[#FF7A5C]/25"
                            : "border border-[#8BD35F]/60 bg-[#8BD35F]/25 text-[#2A2A28] hover:bg-[#8BD35F]/45"
                        }`}
                      >
                        {student.isActive ? <ShieldOff className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                        {student.isActive ? "Deactivate" : "Reactivate"}
                      </button>
                      {rowFeedback[student._id]?.text && (
                        <p className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${rowFeedback[student._id].type === "error" ? "bg-[#FF7A5C]/15 text-[#B42318]" : "bg-[#8BD35F]/20 text-[#2F6B1E]"}`}>
                          {rowFeedback[student._id].text}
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
        <Empty title="No matching students" text="Try clearing your search or filters." />
      )}
    </div>
  );
};

export default AdminStudents;
