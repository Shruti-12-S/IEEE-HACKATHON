import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Edit3, LibraryBig, PackageCheck, PackageMinus, Plus, RotateCcw, Search, Trash2, Upload } from "lucide-react";
import { api } from "../api/client";
import ConfirmModal from "../components/ConfirmModal";
import StatCard from "../components/StatCard";
import { Empty, ErrorBox, Loading } from "../components/State";

const blank = {
  title: "",
  author: "",
  isbn: "",
  category: "",
  topic: "",
  totalCopies: 1,
  availableCopies: 1,
  shelfLocation: "",
  coverUrl: "",
  tags: "",
  description: ""
};

const toPayload = (form) => ({
  ...form,
  totalCopies: Number(form.totalCopies),
  availableCopies: Number(form.availableCopies),
  tags: String(form.tags || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
});

const AdminBooks = () => {
  const [books, setBooks] = useState(null);
  const [stats, setStats] = useState(null);
  const [allCategories, setAllCategories] = useState([]);
  const [allTopics, setAllTopics] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [filters, setFilters] = useState({ q: "", category: "", topic: "", availability: "all" });
  const [debouncedQ, setDebouncedQ] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const fileInputRef = useRef(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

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
    if (filters.category) params.set("category", filters.category);
    if (filters.topic) params.set("topic", filters.topic);
    if (filters.availability === "available") params.set("available", "true");
    if (filters.availability === "unavailable") params.set("available", "false");
    if (filters.availability === "low") params.set("lowStock", "true");
    return params.toString();
  }, [debouncedQ, filters.category, filters.topic, filters.availability]);

  const load = () =>
    Promise.all([api(`/books?${query}`), api("/books/admin/stats"), api("/books")]).then(([bookData, statData, fullCatalog]) => {
      setBooks(bookData);
      setStats(statData);
      setAllCategories([...new Set(fullCatalog.map((b) => b.category).filter(Boolean))].sort());
      setAllTopics([...new Set(fullCatalog.map((b) => b.topic).filter(Boolean))].sort());
    });

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [query]);

  if (!books || !stats) return <Loading label="Loading book inventory" />;

  const resetForm = () => {
    setForm(blank);
    setEditing(null);
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const payload = toPayload(form);
      if (payload.availableCopies > payload.totalCopies) throw new Error("Available copies cannot exceed total copies");
      if (editing) await api(`/books/${editing}`, { method: "PUT", body: payload });
      else await api("/books", { method: "POST", body: payload });
      setMessage(editing ? "Book updated successfully." : "Book added successfully.");
      resetForm();
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const edit = (book) => {
    setEditing(book._id);
    setForm({ ...blank, ...book, tags: book.tags?.join(", ") || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = (book) => {
    setError("");
    setMessage("");
    setDeleteTarget(book);
  };

  const confirmRemove = async () => {
    const book = deleteTarget;
    if (!book) return;
    setDeleteTarget(null);
    try {
      await api(`/books/${book._id}`, { method: "DELETE" });
      setMessage("Book deleted successfully.");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const adjust = async (book, totalDelta, availableDelta) => {
    setError("");
    setMessage("");
    try {
      await api(`/books/${book._id}/inventory`, { method: "PATCH", body: { totalDelta, availableDelta } });
      setMessage("Inventory updated.");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const parseCsvLine = (line) => {
    const result = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const handleImportCsv = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setMessage("");
    setError("");
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) throw new Error("CSV must include a header row and at least one book row.");
      const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, ""));
      const rows = lines.slice(1).map((line) => {
        const cols = parseCsvLine(line);
        const get = (...keys) => {
          const idx = headers.findIndex((h) => keys.includes(h));
          return idx >= 0 ? cols[idx] : "";
        };
        return {
          title: get("title"),
          author: get("author"),
          isbn: get("isbn"),
          category: get("category"),
          topic: get("topic"),
          totalCopies: get("totalcopies", "total"),
          availableCopies: get("availablecopies", "available"),
          shelfLocation: get("shelflocation", "shelf"),
          tags: get("tags"),
          description: get("description")
        };
      });
      const res = await api("/books/bulk-import", { method: "POST", body: { books: rows } });
      setMessage(`Imported ${res.insertedCount} book(s)${res.skippedCount ? ` (${res.skippedCount} skipped)` : ""}.`);
      if (res.errors?.length) setError(res.errors.join(" | "));
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const downloadSampleCsv = () => {
    const sample = [
      ["Title", "Author", "ISBN", "Category", "Topic", "Total Copies", "Available Copies", "Shelf", "Tags", "Description"],
      ["Clean Architecture", "Robert C. Martin", "978-0134494166", "Computer Science", "Software Engineering", "5", "5", "CS-B2", "architecture,design", "A guide to software structure and design."]
    ]
      .map((row) => row.map((c) => `"${c}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([sample], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "books-import-template.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const categories = allCategories;
  const topics = allTopics;
  const totalPages = Math.max(1, Math.ceil(books.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedBooks = books.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-[#2A2A28]">Admin Book Management</h2>
          <p className="text-xs sm:text-sm text-[#5A5A55]">Add, edit, delete, search, bulk import CSV, and manage inventory.</p>
        </div>
        <div className="flex w-full sm:w-auto flex-wrap gap-2">
          <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={handleImportCsv} />
          <button className="btn-secondary flex-1 sm:flex-initial text-xs sm:text-sm" onClick={downloadSampleCsv}>Sample CSV</button>
          <button className="btn-secondary flex-1 sm:flex-initial text-xs sm:text-sm" onClick={() => fileInputRef.current?.click()}><Upload className="h-4 w-4" /> Import CSV</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Titles" value={stats.totalTitles} icon={LibraryBig} />
        <StatCard label="Total Copies" value={stats.totalCopies} icon={PackageCheck} tone="teal" />
        <StatCard label="Available" value={stats.availableCopies} icon={PackageCheck} tone="blue" />
        <StatCard label="Issued" value={stats.issuedCopies} icon={PackageMinus} tone="amber" />
        <StatCard label="Low Stock" value={stats.lowStock} icon={PackageMinus} tone="rose" />
        <StatCard label="Unavailable" value={stats.unavailable} icon={PackageMinus} tone="rose" />
      </div>

      {message && <div className="rounded-xl border border-[#8BD35F]/60 bg-[#8BD35F]/20 p-3.5 text-sm font-semibold text-[#2A2A28]">{message}</div>}
      {error && <ErrorBox message={error} />}

      <form className="card min-w-0 space-y-4" onSubmit={submit}>
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <h3 className="font-bold text-[#2A2A28]">{editing ? "Edit book" : "Add new book"}</h3>
          {editing && <button type="button" className="btn-secondary text-xs" onClick={resetForm}><RotateCcw className="h-4 w-4" /> Cancel edit</button>}
        </div>
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
          <input className="input min-w-0" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <input className="input min-w-0" placeholder="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} required />
          <input className="input min-w-0" placeholder="ISBN" value={form.isbn || ""} onChange={(e) => setForm({ ...form, isbn: e.target.value })} />
          <input className="input min-w-0" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
          <input className="input min-w-0" placeholder="Topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} required />
          <input className="input min-w-0" placeholder="Shelf location" value={form.shelfLocation} onChange={(e) => setForm({ ...form, shelfLocation: e.target.value })} />
          <input className="input min-w-0" min="0" type="number" placeholder="Total copies" value={form.totalCopies} onChange={(e) => setForm({ ...form, totalCopies: e.target.value })} />
          <input className="input min-w-0" min="0" type="number" placeholder="Available copies" value={form.availableCopies} onChange={(e) => setForm({ ...form, availableCopies: e.target.value })} />
          <input className="input min-w-0" placeholder="Tags, comma separated" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          <input className="input min-w-0 sm:col-span-2" placeholder="Cover image URL" value={form.coverUrl} onChange={(e) => setForm({ ...form, coverUrl: e.target.value })} />
          <button className="inline-flex w-full sm:col-span-2 md:col-span-1 items-center justify-center gap-2 rounded-xl bg-[#2A2A28] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2A2A28]/90"><Plus className="h-4 w-4" /> {editing ? "Update book" : "Add book"}</button>
          <textarea className="input min-w-0 sm:col-span-2 md:col-span-3" rows="3" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
      </form>

      <section className="card min-w-0 grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-[1.5fr_1fr_1fr_1fr_auto]">
        <div className="relative min-w-0 sm:col-span-2 md:col-span-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5A5A55]" />
          <input className="input pl-9" placeholder="Search title, author, tag, ISBN" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
        </div>
        <select className="input min-w-0" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((category) => <option key={category}>{category}</option>)}
        </select>
        <select className="input min-w-0" value={filters.topic} onChange={(e) => setFilters({ ...filters, topic: e.target.value })}>
          <option value="">All topics</option>
          {topics.map((topic) => <option key={topic}>{topic}</option>)}
        </select>
        <select className="input min-w-0" value={filters.availability} onChange={(e) => setFilters({ ...filters, availability: e.target.value })}>
          <option value="all">All stock</option>
          <option value="available">Available</option>
          <option value="low">Low stock</option>
          <option value="unavailable">Unavailable</option>
        </select>
        <button className="btn-secondary w-full sm:col-span-2 md:col-span-1 md:w-auto" onClick={() => setFilters({ q: "", category: "", topic: "", availability: "all" })}>Clear</button>
      </section>

      {books.length ? (
        <div className="min-w-0 rounded-2xl border border-[#2A2A28]/10 bg-white shadow-[0_6px_18px_rgba(42,42,40,0.05)] overflow-hidden">
          <p className="border-b border-[#2A2A28]/10 bg-[#F5F1E6]/50 px-4 py-1.5 text-[11px] font-semibold text-[#5A5A55] md:hidden">
            Swipe table horizontally to see inventory &amp; actions →
          </p>
          <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm border-collapse">
            <thead className="border-b border-[#2A2A28]/10 bg-[#F5F1E6]/70 text-[11px] font-bold uppercase tracking-wider text-[#5A5A55]">
              <tr>
                <th className="px-4 py-3.5 whitespace-nowrap">Book</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Category</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Inventory</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Shelf</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Popularity</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Quick Inventory</th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A28]/5">
              {pagedBooks.map((book) => (
                <tr className="align-middle transition hover:bg-[#F5F1E6]/40" key={book._id}>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <img className="h-14 w-10 shrink-0 rounded-lg border border-[#2A2A28]/10 object-cover" src={book.coverUrl || "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=300&q=80"} alt={book.title} />
                      <div className="min-w-0">
                        <p className="max-w-[240px] truncate font-semibold text-[#2A2A28]">{book.title}</p>
                        <p className="text-xs text-[#5A5A55]">{book.author}</p>
                        <p className="font-mono text-[11px] text-[#5A5A55]/80">{book.isbn || "No ISBN"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <p className="font-medium text-[#2A2A28]">{book.category}</p>
                    <p className="text-xs text-[#5A5A55]">{book.topic}</p>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className={book.availableCopies === 0 ? "font-bold text-[#B42318]" : book.availableCopies <= 2 ? "font-bold text-[#9A6700]" : "font-bold text-[#2F6B1E]"}>
                      {book.availableCopies}/{book.totalCopies}
                    </span>
                    <p className="text-xs text-[#5A5A55]">{book.availableCopies === 0 ? "Unavailable" : book.availableCopies <= 2 ? "Low stock" : "Healthy"}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium text-[#5A5A55] whitespace-nowrap">{book.shelfLocation || "Not assigned"}</td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <p className="font-semibold text-[#2A2A28]">{book.issueCount || 0} issues</p>
                    <p className="text-xs text-[#5A5A55]">{book.averageRating || 0}/5 rating</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      <button className="btn-secondary px-2.5 py-1.5 text-xs whitespace-nowrap" onClick={() => adjust(book, 1, 1)}>+ Copy</button>
                      <button className="btn-secondary px-2.5 py-1.5 text-xs whitespace-nowrap" onClick={() => adjust(book, 0, 1)}>+ Return</button>
                      <button
                        className="btn-secondary px-2.5 py-1.5 text-xs whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={book.availableCopies <= 0}
                        title={book.availableCopies <= 0 ? "All copies are currently issued" : "Remove one available copy"}
                        onClick={() => adjust(book, -1, -1)}
                      >
                        - Copy
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="flex justify-end gap-1.5">
                      <button className="btn-secondary px-2.5 py-1.5 text-xs" onClick={() => edit(book)}><Edit3 className="h-3.5 w-3.5" /> Edit</button>
                      <button className="btn-secondary px-2.5 py-1.5 text-xs text-[#B42318]" onClick={() => remove(book)}><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 border-t border-[#2A2A28]/10 bg-[#F5F1E6]/60 px-4 py-3 text-xs font-semibold text-[#5A5A55]">
            <span>
              Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, books.length)} of {books.length} books
            </span>
            <div className="flex items-center gap-2">
              <button
                className="inline-flex items-center gap-1 rounded-lg border border-[#2A2A28]/15 bg-white px-2.5 py-1.5 text-[#2A2A28] disabled:opacity-40"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <span className="text-[#2A2A28]">Page {safePage} / {totalPages}</span>
              <button
                className="inline-flex items-center gap-1 rounded-lg border border-[#2A2A28]/15 bg-white px-2.5 py-1.5 text-[#2A2A28] disabled:opacity-40"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : <Empty title="No books match" text="Try clearing filters or add a new book above." />}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Book"
        message={deleteTarget ? `Remove "${deleteTarget.title}" from the library inventory? This action cannot be undone.` : ""}
        confirmLabel="Delete Book"
        onConfirm={confirmRemove}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default AdminBooks;
