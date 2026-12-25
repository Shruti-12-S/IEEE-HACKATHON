import { useEffect, useState } from "react";
import { History, RefreshCw, Search } from "lucide-react";
import { api } from "../api/client";
import { Empty, ErrorBox, Loading } from "../components/State";
import { fmtDate } from "../utils/format";

const typeBadge = {
  book: "bg-[#6EC1FF]/25 text-[#0369A1]",
  inventory: "bg-[#8BD35F]/25 text-[#2F6B1E]",
  issue: "bg-[#F5E01A]/35 text-[#6B5B00]",
  reservation: "bg-[#E8C4FF]/60 text-[#2A2A28]",
  student: "bg-slate-200 text-[#2A2A28]",
  fine: "bg-[#FF7A5C]/20 text-[#B42318]",
  reminder: "bg-[#FF9EC6]/35 text-[#2A2A28]"
};

const formatAction = (action = "") =>
  action
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const AdminAuditLogs = () => {
  const [logs, setLogs] = useState(null);
  const [targetType, setTargetType] = useState("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const load = () => {
    setError("");
    const params = new URLSearchParams();
    if (targetType !== "all") params.set("targetType", targetType);
    if (debouncedSearch) params.set("q", debouncedSearch);
    api(`/admin/audit-logs?${params}`)
      .then(setLogs)
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, [targetType, debouncedSearch]);

  if (!logs && !error) return <Loading label="Loading audit log" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#2A2A28]">Activity &amp; Audit Log</h2>
          <p className="text-xs sm:text-sm text-[#5A5A55]">
            Trace every admin approval, rejection, return, inventory adjustment, fine update, and reminder.
          </p>
        </div>
        <button
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#2A2A28]/15 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#2A2A28] shadow-sm transition hover:bg-[#F5E01A]/35"
          onClick={load}
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {error && <ErrorBox message={error} />}

      <section className="rounded-2xl border border-[#2A2A28]/10 bg-white p-3.5 sm:p-4 shadow-sm grid gap-3 md:grid-cols-[1.5fr_1fr_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5A5A55]" />
          <input
            className="input pl-9"
            placeholder="Search admin, action, book, or details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input" value={targetType} onChange={(e) => setTargetType(e.target.value)}>
          <option value="all">All categories</option>
          <option value="issue">Issues &amp; returns</option>
          <option value="book">Books</option>
          <option value="inventory">Inventory &amp; CSV imports</option>
          <option value="fine">Fines</option>
          <option value="reminder">Reminders</option>
          <option value="reservation">Reservations</option>
          <option value="student">Students</option>
        </select>
        <button
          className="btn-secondary"
          onClick={() => { setSearch(""); setTargetType("all"); }}
        >
          Clear
        </button>
      </section>

      {logs && logs.length ? (
        <div className="min-w-0 w-full overflow-x-auto rounded-2xl border border-[#2A2A28]/10 bg-white shadow-[0_6px_18px_rgba(42,42,40,0.05)]">
          <table className="w-full min-w-[820px] text-left text-sm border-collapse">
            <thead className="border-b border-[#2A2A28]/10 bg-[#F5F1E6]/70 text-[11px] font-bold uppercase tracking-wider text-[#5A5A55]">
              <tr>
                <th className="px-4 py-3.5 whitespace-nowrap">Action</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Category</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Target</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Details</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Admin</th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A28]/5">
              {logs.map((log) => (
                <tr key={log._id} className="align-middle transition hover:bg-[#F5F1E6]/40">
                  <td className="px-4 py-3.5 font-bold text-[#2A2A28] whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <History className="h-3.5 w-3.5 shrink-0 text-[#5A5A55]" />
                      {formatAction(log.action)}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${typeBadge[log.targetType] || "bg-[#F5F1E6] text-[#5A5A55]"}`}>
                      {log.targetType}
                    </span>
                  </td>
                  <td className="max-w-[210px] truncate px-4 py-3.5 font-semibold text-[#2A2A28]" title={log.targetLabel}>
                    {log.targetLabel || "—"}
                  </td>
                  <td className="max-w-[300px] truncate px-4 py-3.5 text-xs text-[#5A5A55]" title={log.details}>
                    {log.details || "—"}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-[#2A2A28] whitespace-nowrap">
                    {log.actorName}
                  </td>
                  <td className="px-4 py-3.5 text-right text-xs text-[#5A5A55] whitespace-nowrap">
                    {fmtDate(log.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty
          title="No audit events yet"
          text="Admin actions like approving issues, adjusting inventory, sending reminders, and updating fines will appear here automatically."
        />
      )}
    </div>
  );
};

export default AdminAuditLogs;
