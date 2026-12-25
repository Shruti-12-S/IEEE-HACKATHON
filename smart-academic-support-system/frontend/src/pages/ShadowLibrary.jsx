import { useEffect, useState } from "react";
import { Library, Plus, Trash2, ArrowRight, CheckCircle2, XCircle, Clock, Search, BookOpen, RefreshCw, Send, Tag, MessageSquare, Inbox, BookMarked } from "lucide-react";
import { api } from "../api/client";
import ConfirmModal from "../components/ConfirmModal";
import { Empty, ErrorBox, Loading } from "../components/State";
import { useAuth } from "../context/AuthContext";

const statusTone = {
  available: "bg-[#8BD35F]/20 text-[#2F6B1E] border-[#8BD35F]/40",
  requested: "bg-[#F5E01A]/35 text-[#6B5B00] border-[#F5E01A]/60",
  borrowed: "bg-[#6EC1FF]/25 text-[#0369A1] border-[#6EC1FF]/40"
};

const requestStatusTone = {
  pending: "bg-[#F5E01A]/35 text-[#6B5B00] border border-[#F5E01A]/60",
  approved: "bg-[#6EC1FF]/25 text-[#0369A1] border border-[#6EC1FF]/40",
  rejected: "bg-[#FF7A5C]/20 text-[#B42318] border border-[#FF7A5C]/40",
  returned: "bg-[#8BD35F]/25 text-[#2F6B1E] border border-[#8BD35F]/40"
};

const ShadowLibrary = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("marketplace"); // marketplace | bookshelf | incoming | outgoing
  
  // States
  const [marketplaceBooks, setMarketplaceBooks] = useState([]);
  const [myBooks, setMyBooks] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [outgoingRequests, setOutgoingRequests] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Search keyword
  const [searchQuery, setSearchQuery] = useState("");

  // Request borrow modal state
  const [requestBook, setRequestBook] = useState(null);
  const [borrowMessage, setBorrowMessage] = useState("");

  // Add book form state
  const [newTitle, setNewTitle] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newCategory, setNewCategory] = useState("Computer Science");
  const [newDesc, setNewDesc] = useState("");

  // Action notes
  const [actionNotes, setActionNotes] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = () => {
    setLoading(true);
    setError("");
    Promise.all([
      api("/p2p/books"),
      api("/p2p/my-books"),
      api("/p2p/requests/incoming"),
      api("/p2p/requests/outgoing")
    ])
      .then(([marketData, shelfData, incomingData, outgoingData]) => {
        setMarketplaceBooks(marketData);
        setMyBooks(shelfData);
        setIncomingRequests(incomingData);
        setOutgoingRequests(outgoingData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleListBook = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAuthor.trim()) return;

    try {
      const book = await api("/p2p/books", {
        method: "POST",
        body: { title: newTitle, author: newAuthor, category: newCategory, description: newDesc }
      });
      setMyBooks([book, ...myBooks]);
      setMessage(`"${newTitle}" added to your shared bookshelf successfully.`);
      setNewTitle("");
      setNewAuthor("");
      setNewDesc("");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteBook = (bookId, title) => {
    setDeleteTarget({ id: bookId, title });
  };

  const confirmDeleteBook = async () => {
    if (!deleteTarget) return;
    const { id, title } = deleteTarget;
    setDeleteTarget(null);
    try {
      await api(`/p2p/books/${id}`, { method: "DELETE" });
      setMyBooks((prev) => prev.filter((b) => b._id !== id));
      setMessage(`"${title}" removed from your bookshelf.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSendBorrowRequest = async (e) => {
    e.preventDefault();
    if (!requestBook) return;

    try {
      await api("/p2p/requests", {
        method: "POST",
        body: { bookId: requestBook._id, message: borrowMessage }
      });
      setMessage(`Borrow request for "${requestBook.title}" submitted to peer owner.`);
      setRequestBook(null);
      setBorrowMessage("");
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleProcessRequest = async (requestId, action) => {
    try {
      const note = actionNotes[requestId] || "";
      await api(`/p2p/requests/${requestId}/${action}`, {
        method: "PATCH",
        body: { notes: note }
      });
      setMessage(`Request action '${action}' completed successfully.`);
      setActionNotes(prev => {
        const copy = { ...prev };
        delete copy[requestId];
        return copy;
      });
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Filtered books based on search keyword
  const filteredBooks = marketplaceBooks.filter(book =>
    [book.title, book.author, book.category, book.description, book.owner?.name]
      .filter(Boolean)
      .some(val => val.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) return <Loading label="Entering Shadow Library marketplace..." />;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-3 sm:gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#2A2A28] tracking-tight">Shadow Library</h2>
            <p className="text-xs sm:text-sm text-[#5A5A55] mt-1">Peer-to-Peer book lending network. Share your books and borrow course reference materials directly from peers.</p>
          </div>
          <button className="btn-secondary shrink-0 py-2 px-3.5 shadow-sm text-xs font-bold" onClick={loadData}>
            <RefreshCw className="h-4 w-4 text-[#5A5A55]" /> Refresh
          </button>
        </div>
        <div className="w-full overflow-x-auto pb-1">
          <div className="inline-flex min-w-full sm:min-w-0 rounded-xl bg-[#F5F1E6] p-1 border border-[#2A2A28]/10 whitespace-nowrap">
            {["marketplace", "bookshelf", "incoming", "outgoing"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-lg px-3 sm:px-3.5 py-2 text-xs font-bold capitalize transition duration-150 ${activeTab === tab ? "bg-white text-[#0369A1] shadow-sm" : "text-[#5A5A55] hover:text-[#2A2A28]"}`}
              >
                {tab === "bookshelf" ? "My Bookshelf" : tab === "incoming" ? `Incoming (${incomingRequests.filter(r => r.status === 'pending').length})` : tab === "outgoing" ? "Outgoing" : "Marketplace"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-[#8BD35F]/50 bg-[#8BD35F]/20 p-3.5 sm:p-4 text-xs sm:text-sm font-semibold text-[#2F6B1E] shadow-sm">
          {message}
        </div>
      )}
      {error && <ErrorBox message={error} />}

      {/* Tabs Content */}
      {activeTab === "marketplace" && (
        <div className="space-y-4 sm:space-y-5">
          {/* Search bar */}
          <div className="card max-w-xl relative p-0 border border-[#2A2A28]/10 shadow-sm">
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-[#5A5A55]" />
            <input
              className="w-full bg-transparent pl-9 pr-4 py-3 text-xs sm:text-sm outline-none placeholder:text-[#5A5A55] font-medium"
              placeholder="Search books by title, author, category, or owner..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Grid list of books */}
          {filteredBooks.length ? (
            <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredBooks.map((book) => (
                <div key={book._id} className="card bg-white border border-[#2A2A28]/10 rounded-2xl p-4 sm:p-5 hover:shadow-lg transition duration-200 flex flex-col justify-between min-h-[230px]">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-extrabold capitalize ${statusTone[book.status] || "bg-[#F5F1E6]/70 text-[#5A5A55]"}`}>
                        {book.status}
                      </span>
                      <span className="text-[10px] text-[#5A5A55] font-bold uppercase tracking-wider">{book.category}</span>
                    </div>

                    <div className="mt-3.5 flex gap-3 items-start">
                      <div className="h-10 w-10 rounded-xl bg-[#6EC1FF]/20 border border-[#6EC1FF]/35 flex items-center justify-center text-[#0369A1] shrink-0">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-[#2A2A28] text-sm leading-snug line-clamp-2" title={book.title}>{book.title}</h4>
                        <p className="text-xs text-[#5A5A55] font-medium mt-0.5">{book.author}</p>
                      </div>
                    </div>
                    
                    <p className="text-[11px] text-[#5A5A55] line-clamp-3 mt-3">{book.description || "No description provided."}</p>
                  </div>

                  <div className="border-t border-slate-50 pt-3 flex justify-between items-center mt-3">
                    <div className="min-w-0">
                      <p className="text-[10px] text-[#5A5A55] font-bold uppercase">Owner</p>
                      <p className="text-xs text-[#5A5A55] font-semibold truncate max-w-[120px]">{book.owner?.name}</p>
                    </div>
                    {book.status === "available" ? (
                      <button
                        onClick={() => setRequestBook(book)}
                        className="inline-flex items-center gap-1 bg-[#2A2A28] hover:bg-[#2A2A28]/90 text-white rounded-lg px-3 py-1.5 text-xs font-bold transition"
                      >
                        Request <ArrowRight className="h-3 w-3" />
                      </button>
                    ) : (
                      <span className="text-xs text-[#5A5A55] font-medium italic">Unavailable</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Empty title="No books listed" text="Be the first to list personally owned books for peer borrowing!" />
          )}
        </div>
      )}

      {activeTab === "bookshelf" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
          {/* Left panel: List a Book Form */}
          <div className="card space-y-4 shadow-sm border border-[#2A2A28]/10 bg-white">
            <h3 className="text-xs font-extrabold text-[#2A2A28] uppercase tracking-wider">List a book to share</h3>
            <form onSubmit={handleListBook} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-[#5A5A55] uppercase tracking-wider">Book Title</label>
                <input
                  className="input mt-1.5 text-xs"
                  placeholder="e.g. Introduction to Algorithms"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#5A5A55] uppercase tracking-wider">Author Name</label>
                <input
                  className="input mt-1.5 text-xs"
                  placeholder="e.g. Thomas H. Cormen"
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#5A5A55] uppercase tracking-wider">Category / Genre</label>
                <select
                  className="input mt-1.5 text-xs font-bold text-[#2A2A28]"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Physics">Physics</option>
                  <option value="Self-Help">Self-Help</option>
                  <option value="Other Science">Other Science</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-[#5A5A55] uppercase tracking-wider">Condition / Description</label>
                <textarea
                  className="input mt-1.5 text-xs min-h-20 resize-none"
                  placeholder="Describe book condition, return terms, or details..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary w-full py-2.5 text-xs font-bold">
                <Plus className="h-4 w-4" /> Share Book
              </button>
            </form>
          </div>

          {/* Right panel: Student owned Books list */}
          <div className="card space-y-4 shadow-soft border border-[#2A2A28]/10 bg-white">
            <h3 className="text-xs font-extrabold text-[#2A2A28] uppercase tracking-wider">My Shared Books</h3>
            {myBooks.length ? (
              <div className="overflow-x-auto rounded-2xl border border-[#2A2A28]/10 bg-white shadow-[0_6px_18px_rgba(42,42,40,0.05)]">
                <table className="w-full min-w-[620px] text-left text-sm border-collapse">
                  <thead className="border-b border-[#2A2A28]/10 bg-[#F5F1E6]/70 text-[11px] font-bold uppercase tracking-wider text-[#5A5A55]">
                    <tr>
                      <th className="px-4 py-3.5 whitespace-nowrap">Book Details</th>
                      <th className="px-4 py-3.5 whitespace-nowrap">Category</th>
                      <th className="px-4 py-3.5 whitespace-nowrap">Status</th>
                      <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2A2A28]/5">
                    {myBooks.map((book) => (
                      <tr key={book._id} className="align-middle transition hover:bg-[#F5F1E6]/40">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-[#6EC1FF]/20 border border-[#6EC1FF]/35 flex items-center justify-center text-[#0369A1] shrink-0">
                              <BookOpen className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="max-w-[200px] truncate font-semibold text-[#2A2A28] leading-tight" title={book.title}>{book.title}</p>
                              <p className="text-xs text-[#5A5A55] font-medium mt-0.5">{book.author}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-semibold text-[#5A5A55] whitespace-nowrap">{book.category}</td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${statusTone[book.status] || "bg-[#F5F1E6] text-[#5A5A55] border-[#2A2A28]/10"}`}>
                            {book.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <button
                            onClick={() => handleDeleteBook(book._id, book.title)}
                            disabled={book.status === "borrowed"}
                            className="inline-flex rounded-lg p-2 text-[#B42318] hover:bg-[#FF7A5C]/15 disabled:opacity-40 transition"
                            title={book.status === "borrowed" ? "Cannot delete a borrowed book" : "Delete book"}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty title="Your bookshelf is empty" text="List a textbook above to start building your sharing score!" />
            )}
          </div>
        </div>
      )}

      {activeTab === "incoming" && (
        <div className="card space-y-4 shadow-soft border border-[#2A2A28]/10 bg-white">
          <h3 className="text-xs font-extrabold text-[#2A2A28] uppercase tracking-wider flex items-center gap-1.5">
            <Inbox className="h-4 w-4 text-[#0369A1]" /> Incoming Borrow Requests
          </h3>
          {incomingRequests.length ? (
            <div className="overflow-x-auto rounded-2xl border border-[#2A2A28]/10 bg-white shadow-[0_6px_18px_rgba(42,42,40,0.05)]">
              <table className="w-full min-w-[820px] text-left text-sm border-collapse">
                <thead className="border-b border-[#2A2A28]/10 bg-[#F5F1E6]/70 text-[11px] font-bold uppercase tracking-wider text-[#5A5A55]">
                  <tr>
                    <th className="px-4 py-3.5 whitespace-nowrap">Borrower</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Book Requested</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Request Note</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Status</th>
                    <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions & Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2A28]/5">
                  {incomingRequests.map((req) => (
                    <tr key={req._id} className="align-middle transition hover:bg-[#F5F1E6]/40">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#2A2A28] leading-tight">{req.borrower?.name}</p>
                        <p className="text-xs text-[#5A5A55] mt-0.5 font-medium">{req.borrower?.email}</p>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#2A2A28]">{req.book?.title}</td>
                      <td className="max-w-[220px] truncate px-4 py-3.5 text-xs text-[#5A5A55] italic" title={req.message}>
                        "{req.message || "No notes written."}"
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${requestStatusTone[req.status] || "bg-[#F5F1E6] text-[#5A5A55]"}`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex flex-col items-end gap-2">
                          {req.status === "pending" && (
                            <div className="w-full max-w-[240px]">
                              <input
                                type="text"
                                className="input py-1 px-2.5 text-xs placeholder:text-[#5A5A55] w-full"
                                placeholder="Response note (optional)..."
                                value={actionNotes[req._id] || ""}
                                onChange={(e) => setActionNotes({ ...actionNotes, [req._id]: e.target.value })}
                              />
                            </div>
                          )}

                          <div className="flex gap-1.5 justify-end">
                            {req.status === "pending" && (
                              <>
                                <button
                                  onClick={() => handleProcessRequest(req._id, "approve")}
                                  className="inline-flex items-center gap-1 rounded bg-emerald-600 text-white hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold transition"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                                </button>
                                <button
                                  onClick={() => handleProcessRequest(req._id, "reject")}
                                  className="inline-flex items-center gap-1 rounded border border-[#FF7A5C]/30 bg-[#FF7A5C]/15 text-[#B42318] hover:bg-[#FF7A5C]/15 px-3 py-1.5 text-xs font-bold transition"
                                >
                                  <XCircle className="h-3.5 w-3.5" /> Reject
                                </button>
                              </>
                            )}

                            {req.status === "approved" && (
                              <button
                                onClick={() => handleProcessRequest(req._id, "return")}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#2A2A28] text-white hover:bg-[#2A2A28]/90 px-3 py-1.5 text-xs font-bold transition"
                              >
                                Fulfill Return
                              </button>
                            )}

                            {["returned", "rejected"].includes(req.status) && (
                              <span className="text-xs text-[#5A5A55] font-medium italic">
                                {req.notes ? `"${req.notes}"` : "Completed"}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty title="No incoming requests" text="Requests from other students to borrow your books will appear here." />
          )}
        </div>
      )}

      {activeTab === "outgoing" && (
        <div className="card space-y-4 shadow-soft border border-[#2A2A28]/10 bg-white">
          <h3 className="text-xs font-extrabold text-[#2A2A28] uppercase tracking-wider flex items-center gap-1.5">
            <BookMarked className="h-4 w-4 text-[#0369A1]" /> Outgoing Borrow Logs
          </h3>
          {outgoingRequests.length ? (
            <div className="overflow-x-auto rounded-2xl border border-[#2A2A28]/10 bg-white shadow-[0_6px_18px_rgba(42,42,40,0.05)]">
              <table className="w-full min-w-[760px] text-left text-sm border-collapse">
                <thead className="border-b border-[#2A2A28]/10 bg-[#F5F1E6]/70 text-[11px] font-bold uppercase tracking-wider text-[#5A5A55]">
                  <tr>
                    <th className="px-4 py-3.5 whitespace-nowrap">Owner</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Book Title</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Requested On</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Status</th>
                    <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions / Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2A28]/5">
                  {outgoingRequests.map((req) => (
                    <tr key={req._id} className="align-middle transition hover:bg-[#F5F1E6]/40">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#2A2A28] leading-tight">{req.owner?.name}</p>
                        <p className="text-xs text-[#5A5A55] mt-0.5 font-medium">{req.owner?.email}</p>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#2A2A28]">{req.book?.title}</td>
                      <td className="px-4 py-3.5 text-xs font-medium text-[#5A5A55] whitespace-nowrap">{new Date(req.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${requestStatusTone[req.status] || "bg-[#F5F1E6] text-[#5A5A55]"}`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {req.status === "approved" ? (
                          <button
                            onClick={() => handleProcessRequest(req._id, "return")}
                            className="inline-flex items-center gap-1 rounded bg-emerald-600 text-white hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-bold transition"
                          >
                            Mark as Returned
                          </button>
                        ) : (
                          <span className="text-xs text-[#5A5A55] font-medium italic">
                            {req.notes ? `"${req.notes}"` : "Waiting for peer action"}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty title="No outgoing requests" text="Textbooks you request from other peers will track here." />
          )}
        </div>
      )}

      {/* Borrow Request Confirmation Dialog */}
      {requestBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2A2A28]/50 backdrop-blur-sm">
          <form onSubmit={handleSendBorrowRequest} className="w-full max-w-md space-y-4 rounded-2xl border-2 border-[#2A2A28] bg-white p-6 shadow-[6px_6px_0px_#2A2A28]">
            <div className="flex justify-between items-center border-b border-[#2A2A28]/10 pb-3">
              <h3 className="font-extrabold text-[#2A2A28] text-sm">Borrow Book Request</h3>
              <button type="button" onClick={() => setRequestBook(null)} className="text-[#5A5A55] hover:text-[#2A2A28] text-xs font-bold">Close</button>
            </div>
            
            <div className="bg-[#F5F1E6]/60 p-3.5 rounded-xl border border-[#2A2A28]/10">
              <p className="text-[10px] font-bold text-[#5A5A55] uppercase tracking-wider">Target Book</p>
              <h4 className="font-extrabold text-[#2A2A28] text-sm mt-0.5">{requestBook.title}</h4>
              <p className="text-xs text-[#5A5A55] mt-0.5">{requestBook.author}</p>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#5A5A55] uppercase tracking-wider">Message to owner</label>
              <textarea
                className="input mt-1.5 text-xs min-h-24 resize-none"
                placeholder="Hi, I need this book for my exams next week. I promise to return it within 7 days!"
                value={borrowMessage}
                onChange={(e) => setBorrowMessage(e.target.value)}
                required
              />
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setRequestBook(null)}
                className="btn-secondary text-xs font-bold px-4 py-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary text-xs font-bold px-4 py-2"
              >
                Send Request
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Remove Shared Book"
        message={deleteTarget ? `Remove "${deleteTarget.title}" from your shared bookshelf?` : ""}
        confirmLabel="Remove Book"
        onConfirm={confirmDeleteBook}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default ShadowLibrary;
