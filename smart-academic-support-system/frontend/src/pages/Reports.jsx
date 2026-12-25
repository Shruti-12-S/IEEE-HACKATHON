import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChevronDown, Download, FileText, Printer, RefreshCw } from "lucide-react";
import { api } from "../api/client";
import StatCard from "../components/StatCard";
import { Empty, ErrorBox, Loading } from "../components/State";
import { fmtDate } from "../utils/format";

const colors = ["#0369A1", "#5FA83A", "#E5C800", "#FF7A5C", "#9F7AEA", "#6EC1FF", "#475569", "#8BD35F"];

const formatChartLabel = (val = "") => {
  const s = String(val).replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return s.length > 13 ? `${s.slice(0, 12)}…` : s;
};

const formatMonthLabel = (ym = "") => {
  const match = String(ym).match(/^(\d{4})-(\d{2})$/);
  if (!match) return ym;
  const d = new Date(Number(match[1]), Number(match[2]) - 1, 1);
  return d.toLocaleDateString(undefined, { month: "short", year: "2-digit" });
};

const ChartCard = ({ title, children }) => (
  <section className="card h-72 sm:h-80 min-w-0 overflow-hidden">
    <h3 className="mb-3 font-bold text-[#2A2A28] text-sm">{title}</h3>
    {children}
  </section>
);

const DataTable = ({ title, rows, columns, empty }) => (
  <section className="card min-w-0 overflow-hidden">
    <h3 className="font-bold text-[#2A2A28] text-sm sm:text-base">{title}</h3>
    {rows?.length ? (
      <div className="mt-3 sm:mt-4 w-full overflow-x-auto rounded-2xl border border-[#2A2A28]/10 bg-white">
        <table className="w-full min-w-[540px] text-left text-xs sm:text-sm border-collapse">
          <thead className="border-b border-[#2A2A28]/10 bg-[#F5F1E6]/70 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5A5A55]">
            <tr>{columns.map((column) => <th className="px-3.5 sm:px-4 py-3 whitespace-nowrap" key={column.key}>{column.label}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-[#2A2A28]/5">
            {rows.map((row, index) => (
              <tr className="align-middle transition hover:bg-[#F5F1E6]/40" key={row._id || row.label || index}>
                {columns.map((column) => <td className="px-3.5 sm:px-4 py-3 text-[#2A2A28]" key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : <div className="mt-4"><Empty title={empty || "No data available"} text="This report will populate as activity grows." /></div>}
  </section>
);

const Reports = () => {
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [exportOpen, setExportOpen] = useState(false);
  const [exporting, setExporting] = useState("");

  const load = () => {
    setError("");
    api("/reports/admin").then(setReport).catch((err) => setError(err.message));
  };

  useEffect(() => { load(); }, []);

  const inventorySplit = useMemo(() => report ? [
    { label: "Available", value: report.availableCopies },
    { label: "Issued", value: report.issuedCopies }
  ] : [], [report]);

  if (!report && !error) return <Loading label="Generating reports" />;
  if (error && !report) return <ErrorBox message={error} />;

  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `library-report-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadCsv = (filename, rows) => {
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const todayStamp = () => new Date().toISOString().slice(0, 10);

  const exportCsv = () => {
    const rows = [
      ["Metric", "Value"],
      ["Book Titles", report.totalBooks],
      ["Total Copies", report.totalCopies],
      ["Available Copies", report.availableCopies],
      ["Issued Copies", report.issuedCopies],
      ["Overdue Books", report.overdueBooks],
      ["Active Students", report.activeStudents],
      ["Pending Requests", report.pendingRequests],
      ["Active Reservations", report.activeReservations],
      ["Low Stock Titles", report.lowStockCount],
      ["Unavailable Titles", report.unavailableCount],
      ["Utilization Rate", `${report.utilizationRate}%`],
      ["Estimated Fine Exposure", `Rs. ${report.estimatedFineExposure}`],
      ["Average Rating", report.averageRating]
    ];
    downloadCsv(`campusshelf-summary-${todayStamp()}.csv`, rows);
    setExportOpen(false);
  };

  const exportOverdueFines = async () => {
    setError("");
    setExporting("overdue");
    try {
      const list = await api("/issues/overdue");
      const rows = [
        ["Student", "Email", "Department", "Book", "Due Date", "Days Overdue", "Estimated Fine (Rs.)", "Fine Status"],
        ...list.map((issue) => [
          issue.student?.name || "",
          issue.student?.email || "",
          issue.student?.department || "",
          issue.book?.title || "",
          fmtDate(issue.dueDate),
          issue.daysOverdue || 0,
          issue.estimatedFine || 0,
          issue.fineStatus || "pending"
        ])
      ];
      downloadCsv(`campusshelf-overdue-fines-${todayStamp()}.csv`, rows);
    } catch (err) {
      setError(err.message || "Failed to export overdue & fines report.");
    } finally {
      setExporting("");
      setExportOpen(false);
    }
  };

  const exportInventory = async () => {
    setError("");
    setExporting("inventory");
    try {
      const books = await api("/books");
      const rows = [
        ["Title", "Author", "ISBN", "Category", "Topic", "Shelf", "Total Copies", "Available Copies", "Status", "Issues", "Avg Rating"],
        ...books.map((book) => [
          book.title,
          book.author,
          book.isbn || "",
          book.category,
          book.topic,
          book.shelfLocation || "",
          book.totalCopies,
          book.availableCopies,
          book.availableCopies === 0 ? "Unavailable" : book.availableCopies <= 2 ? "Low Stock" : "Healthy",
          book.issueCount || 0,
          book.averageRating || 0
        ])
      ];
      downloadCsv(`campusshelf-inventory-procurement-${todayStamp()}.csv`, rows);
    } catch (err) {
      setError(err.message || "Failed to export inventory report.");
    } finally {
      setExporting("");
      setExportOpen(false);
    }
  };

  const exportAuditLogs = async () => {
    setError("");
    setExporting("audit");
    try {
      const logs = await api("/admin/audit-logs?limit=200");
      const rows = [
        ["Timestamp", "Admin", "Action", "Category", "Target", "Details"],
        ...logs.map((log) => [
          fmtDate(log.createdAt),
          log.actorName || "",
          log.action || "",
          log.targetType || "",
          log.targetLabel || "",
          log.details || ""
        ])
      ];
      downloadCsv(`campusshelf-audit-log-${todayStamp()}.csv`, rows);
    } catch (err) {
      setError(err.message || "Failed to export audit log report.");
    } finally {
      setExporting("");
      setExportOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-[#2A2A28]">Reports</h2>
          <p className="text-xs sm:text-sm text-[#5A5A55]">Analyze library performance and export operational reports for reviews, finance, and compliance.</p>
        </div>
        <div className="flex w-full sm:w-auto flex-wrap gap-2">
          <button className="btn-secondary px-3 py-2 text-xs sm:text-sm" onClick={load}><RefreshCw className="h-4 w-4" /> Refresh</button>
          <div className="relative">
            <button
              className="btn-secondary px-3 py-2 text-xs sm:text-sm"
              onClick={() => setExportOpen((prev) => !prev)}
            >
              <Download className="h-4 w-4" />
              {exporting ? "Exporting..." : "Export CSV"}
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {exportOpen && (
              <div className="absolute left-0 sm:left-auto sm:right-0 z-20 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#2A2A28]/15 bg-white p-1.5 shadow-[0_12px_28px_rgba(42,42,40,0.12)]">
                <button
                  onClick={exportCsv}
                  className="flex w-full flex-col rounded-xl px-3 py-2 text-left transition hover:bg-[#F5F1E6]"
                >
                  <span className="text-xs font-bold text-[#2A2A28]">Executive Summary</span>
                  <span className="text-[11px] text-[#5A5A55]">KPIs, utilization &amp; fine exposure</span>
                </button>
                <button
                  onClick={exportOverdueFines}
                  className="flex w-full flex-col rounded-xl px-3 py-2 text-left transition hover:bg-[#F5F1E6]"
                >
                  <span className="text-xs font-bold text-[#2A2A28]">Overdue &amp; Fine Reconciliation</span>
                  <span className="text-[11px] text-[#5A5A55]">Due dates, fines &amp; payment status</span>
                </button>
                <button
                  onClick={exportInventory}
                  className="flex w-full flex-col rounded-xl px-3 py-2 text-left transition hover:bg-[#F5F1E6]"
                >
                  <span className="text-xs font-bold text-[#2A2A28]">Inventory &amp; Low-Stock</span>
                  <span className="text-[11px] text-[#5A5A55]">Procurement, stock &amp; demand</span>
                </button>
                <button
                  onClick={exportAuditLogs}
                  className="flex w-full flex-col rounded-xl px-3 py-2 text-left transition hover:bg-[#F5F1E6]"
                >
                  <span className="text-xs font-bold text-[#2A2A28]">Audit Log Trail</span>
                  <span className="text-[11px] text-[#5A5A55]">Admin actions &amp; traceability</span>
                </button>
              </div>
            )}
          </div>
          <button className="btn-secondary px-3 py-2 text-xs sm:text-sm" onClick={exportJson}><FileText className="h-4 w-4" /> JSON</button>
          <button className="btn-primary px-3 py-2 text-xs sm:text-sm" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print</button>
        </div>
      </div>

      {error && <ErrorBox message={error} />}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Book Titles" value={report.totalBooks} />
        <StatCard label="Total Copies" value={report.totalCopies} tone="teal" />
        <StatCard label="Issued Copies" value={report.issuedCopies} tone="amber" />
        <StatCard label="Utilization" value={`${report.utilizationRate}%`} tone="blue" />
        <StatCard label="Overdue" value={report.overdueBooks} tone="rose" />
        <StatCard label="Fine Exposure" value={`Rs. ${report.estimatedFineExposure}`} tone="rose" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        <div className="card min-w-0"><p className="text-xs sm:text-sm text-[#5A5A55] font-medium">Pending requests</p><p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0369A1] tabular-nums">{report.pendingRequests}</p></div>
        <div className="card min-w-0"><p className="text-xs sm:text-sm text-[#5A5A55] font-medium">Active reservations</p><p className="mt-1 text-2xl sm:text-3xl font-bold text-[#2F6B1E] tabular-nums">{report.activeReservations}</p></div>
        <div className="card min-w-0"><p className="text-xs sm:text-sm text-[#5A5A55] font-medium">Low-stock titles</p><p className="mt-1 text-2xl sm:text-3xl font-bold text-[#6B5B00] tabular-nums">{report.lowStockCount}</p></div>
        <div className="card min-w-0"><p className="text-xs sm:text-sm text-[#5A5A55] font-medium">Active students</p><p className="mt-1 text-2xl sm:text-3xl font-bold text-[#2A2A28] tabular-nums">{report.activeStudents}</p><p className="mt-1 sm:mt-2 text-xs text-[#5A5A55]">{report.newStudentsThisWeek} new this week</p></div>
      </div>

      <div className="grid gap-4 sm:gap-6 xl:grid-cols-2">
        <ChartCard title="Library Overview">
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
        </ChartCard>

        <ChartCard title="Issue Request Trend">
          {report.issueTrend?.length ? (
            <ResponsiveContainer width="100%" height="84%">
              <LineChart data={report.issueTrend} margin={{ top: 18, right: 16, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E1D8" />
                <XAxis dataKey="label" tickFormatter={formatMonthLabel} tick={{ fontSize: 10, fill: "#5A5A55" }} interval={0} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#5A5A55" }} />
                <Tooltip labelFormatter={formatMonthLabel} />
                <Line type="monotone" dataKey="value" stroke="#5FA83A" strokeWidth={3} dot={{ r: 4, fill: "#5FA83A" }}>
                  <LabelList dataKey="value" position="top" offset={8} style={{ fontSize: 10, fill: "#2A2A28", fontWeight: 700 }} />
                </Line>
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[80%] items-center justify-center text-sm text-[#5A5A55]">No issue request history yet</div>
          )}
        </ChartCard>
      </div>

      <div className="grid gap-4 sm:gap-6 xl:grid-cols-3">
        <ChartCard title="Inventory Split">
          {inventorySplit.some((i) => i.value > 0) ? (
            <ResponsiveContainer width="100%" height="84%">
              <PieChart>
                <Pie data={inventorySplit} dataKey="value" nameKey="label" outerRadius={56} innerRadius={28} paddingAngle={3} label>
                  {inventorySplit.map((entry, index) => <Cell key={entry.label} fill={colors[index]} />)}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[80%] items-center justify-center text-sm text-[#5A5A55]">No inventory data yet</div>
          )}
        </ChartCard>

        <ChartCard title="Request Status">
          {report.requestStatusDistribution?.length ? (
            <ResponsiveContainer width="100%" height="84%">
              <PieChart>
                <Pie
                  data={report.requestStatusDistribution.map((d) => ({ ...d, label: formatChartLabel(d.label) }))}
                  dataKey="value"
                  nameKey="label"
                  outerRadius={56}
                  innerRadius={28}
                  paddingAngle={3}
                  label
                >
                  {report.requestStatusDistribution.map((entry, index) => <Cell key={entry.label} fill={colors[index % colors.length]} />)}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[80%] items-center justify-center text-sm text-[#5A5A55]">No issue requests yet</div>
          )}
        </ChartCard>

        <ChartCard title="Reservation Status">
          {report.reservationStatusDistribution?.length ? (
            <ResponsiveContainer width="100%" height="84%">
              <PieChart>
                <Pie
                  data={report.reservationStatusDistribution.map((d) => ({ ...d, label: formatChartLabel(d.label) }))}
                  dataKey="value"
                  nameKey="label"
                  outerRadius={56}
                  innerRadius={28}
                  paddingAngle={3}
                  label
                >
                  {report.reservationStatusDistribution.map((entry, index) => <Cell key={entry.label} fill={colors[index % colors.length]} />)}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[80%] items-center justify-center text-sm text-[#5A5A55]">No reservations yet</div>
          )}
        </ChartCard>
      </div>

      <div className="grid gap-4 sm:gap-6 xl:grid-cols-2">
        <ChartCard title="Books by Category">
          {report.categoryDistribution?.length ? (
            <ResponsiveContainer width="100%" height="84%">
              <BarChart data={report.categoryDistribution} margin={{ top: 18, right: 8, left: -16, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E1D8" />
                <XAxis dataKey="label" tickFormatter={formatChartLabel} tick={{ fontSize: 10, fill: "#5A5A55" }} interval={0} angle={-20} textAnchor="end" height={45} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#5A5A55" }} />
                <Tooltip />
                <Bar dataKey="value" fill="#5FA83A" radius={[6, 6, 0, 0]}>
                  <LabelList dataKey="value" position="top" style={{ fontSize: 10, fill: "#2A2A28", fontWeight: 700 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[80%] items-center justify-center text-sm text-[#5A5A55]">No categories yet</div>
          )}
        </ChartCard>

        <ChartCard title="Department Activity">
          {report.departmentActivity?.length ? (
            <ResponsiveContainer width="100%" height="84%">
              <BarChart data={report.departmentActivity} margin={{ top: 18, right: 8, left: -16, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E1D8" />
                <XAxis dataKey="label" tickFormatter={formatChartLabel} tick={{ fontSize: 10, fill: "#5A5A55" }} interval={0} angle={-20} textAnchor="end" height={45} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#5A5A55" }} />
                <Tooltip />
                <Bar dataKey="value" fill="#E5C800" radius={[6, 6, 0, 0]}>
                  <LabelList dataKey="value" position="top" style={{ fontSize: 10, fill: "#2A2A28", fontWeight: 700 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[80%] items-center justify-center text-sm text-[#5A5A55]">No department activity yet</div>
          )}
        </ChartCard>
      </div>

      <div className="grid gap-4 sm:gap-6 xl:grid-cols-2">
        <DataTable
          title="Most Popular Books"
          rows={report.popularBooks}
          columns={[
            { key: "title", label: "Title" },
            { key: "author", label: "Author" },
            { key: "issueCount", label: "Issues" },
            { key: "averageRating", label: "Rating" }
          ]}
        />
        <DataTable
          title="Top Authors by Issue Count"
          rows={report.topAuthors}
          columns={[
            { key: "label", label: "Author" },
            { key: "titles", label: "Titles" },
            { key: "value", label: "Issues" }
          ]}
        />
      </div>

      <div className="grid gap-4 sm:gap-6 xl:grid-cols-2">
        <DataTable
          title="Low Stock Books"
          rows={report.lowStockBooks}
          empty="No low-stock titles"
          columns={[
            { key: "title", label: "Title" },
            { key: "category", label: "Category" },
            { key: "shelfLocation", label: "Shelf", render: (row) => row.shelfLocation || "Not assigned" },
            { key: "availableCopies", label: "Stock", render: (row) => `${row.availableCopies}/${row.totalCopies}` }
          ]}
        />
        <DataTable
          title="Unavailable Books"
          rows={report.unavailableBooks}
          empty="No unavailable books"
          columns={[
            { key: "title", label: "Title" },
            { key: "author", label: "Author" },
            { key: "issueCount", label: "Issues" },
            { key: "shelfLocation", label: "Shelf", render: (row) => row.shelfLocation || "Not assigned" }
          ]}
        />
      </div>

      <DataTable
        title="Overdue Books and Fine Exposure"
        rows={report.overdueIssueList}
        empty="No overdue books"
        columns={[
          { key: "student", label: "Student", render: (row) => row.student?.name || "Unknown" },
          { key: "book", label: "Book", render: (row) => row.book?.title || "Unknown" },
          { key: "dueDate", label: "Due Date", render: (row) => fmtDate(row.dueDate) },
          { key: "daysOverdue", label: "Days Overdue" },
          { key: "fine", label: "Est. Fine", render: (row) => `Rs. ${row.daysOverdue * 5}` }
        ]}
      />

      <DataTable
        title="Recent Issue Activity"
        rows={report.recentIssueRequests}
        columns={[
          { key: "student", label: "Student", render: (row) => row.student?.name || "Unknown" },
          { key: "book", label: "Book", render: (row) => row.book?.title || "Unknown" },
          { key: "status", label: "Status" },
          { key: "createdAt", label: "Date", render: (row) => fmtDate(row.createdAt) }
        ]}
      />
    </div>
  );
};

export default Reports;
