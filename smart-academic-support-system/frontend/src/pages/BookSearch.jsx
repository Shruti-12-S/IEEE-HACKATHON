import { useEffect, useState } from "react";
import { BookmarkPlus, Check } from "lucide-react";
import { api } from "../api/client";
import BookCard from "../components/BookCard";
import { Empty, ErrorBox, Loading } from "../components/State";

const BookSearch = () => {
  const [books, setBooks] = useState([]);
  const [filters, setFilters] = useState({ q: "", title: "", author: "", category: "", topic: "", available: false });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [requestedBookIds, setRequestedBookIds] = useState(new Set());
  const [options, setOptions] = useState({ titles: [], authors: [], categories: [], topics: [] });

  const load = () => {
    setLoading(true);
    setMessage("");
    setIsError(false);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => v && params.set(k, v));
    api(`/books?${params}`)
      .then(setBooks)
      .catch((err) => {
        setMessage(err.message || "Failed to search books. Please try again.");
        setIsError(true);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api("/books"),
      api("/issues/my").catch(() => []),
      api("/reservations/my").catch(() => [])
    ])
      .then(([allBooks, myIssues, myReservations]) => {
        const titles = [...new Set(allBooks.map((b) => b.title).filter(Boolean))].sort();
        const authors = [...new Set(allBooks.map((b) => b.author).filter(Boolean))].sort();
        const categories = [...new Set(allBooks.map((b) => b.category).filter(Boolean))].sort();
        const topics = [...new Set(allBooks.map((b) => b.topic).filter(Boolean))].sort();
        setOptions({ titles, authors, categories, topics });
        setBooks(allBooks);

        const activeBookIds = new Set();
        myIssues.forEach((issue) => {
          if (["pending", "approved", "return_requested"].includes(issue.status) && issue.book?._id) {
            activeBookIds.add(issue.book._id);
          }
        });
        myReservations.forEach((reservation) => {
          if (reservation.status === "active" && reservation.book?._id) {
            activeBookIds.add(reservation.book._id);
          }
        });
        setRequestedBookIds(activeBookIds);
      })
      .catch((err) => {
        setMessage(err.message);
        setIsError(true);
      })
      .finally(() => setLoading(false));
  }, []);

  const request = async (book) => {
    try {
      if (book.availableCopies > 0) {
        await api("/issues/request", { method: "POST", body: { bookId: book._id } });
      } else {
        await api("/reservations", { method: "POST", body: { bookId: book._id } });
      }
      setMessage(book.availableCopies > 0 ? "Issue request submitted successfully." : "Reservation created successfully.");
      setIsError(false);
      setRequestedBookIds((prev) => new Set([...prev, book._id]));
    } catch (err) {
      setMessage(err.message);
      setIsError(true);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#2A2A28]">Book Search</h2>
        <p className="text-xs sm:text-sm text-[#5A5A55]">Find books by title, author, category, topic, and availability.</p>
      </div>
      
      <div className="card grid gap-2.5 sm:gap-3 grid-cols-1 sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr_1fr_auto_auto]">
        <input className="input" placeholder="Search title, author, tag" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
        
        <select className="input" value={filters.title} onChange={(e) => setFilters({ ...filters, title: e.target.value })}>
          <option value="">All Titles</option>
          {options.titles.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        
        <select className="input" value={filters.author} onChange={(e) => setFilters({ ...filters, author: e.target.value })}>
          <option value="">All Authors</option>
          {options.authors.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        
        <select className="input" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All Categories</option>
          {options.categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        
        <select className="input" value={filters.topic} onChange={(e) => setFilters({ ...filters, topic: e.target.value })}>
          <option value="">All Topics</option>
          {options.topics.map((tp) => <option key={tp} value={tp}>{tp}</option>)}
        </select>
        
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={filters.available} onChange={(e) => setFilters({ ...filters, available: e.target.checked })} /> 
          Available
        </label>
        
        <button className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#2A2A28] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#2A2A28]/90" onClick={load}>Search</button>
      </div>

      {message && (
        isError ? (
          <ErrorBox message={message} />
        ) : (
          <div className="rounded-xl border border-[#8BD35F]/60 bg-[#8BD35F]/20 p-4 text-sm font-semibold text-[#2A2A28] flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4D8B2A] shrink-0" />
            {message}
          </div>
        )
      )}

      {loading ? (
        <Loading />
      ) : books.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {books.map((book) => {
            const isRequested = requestedBookIds.has(book._id);
            const buttonText = isRequested 
              ? (book.availableCopies > 0 ? "Requested" : "Reserved") 
              : (book.availableCopies > 0 ? "Request" : "Reserve");
            
            return (
              <BookCard 
                key={book._id} 
                book={book} 
                action={
                  <button 
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2A2A28] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#2A2A28]/90 disabled:bg-[#F5F1E6] disabled:text-[#5A5A55] disabled:border disabled:border-[#2A2A28]/10 disabled:cursor-not-allowed" 
                    onClick={() => !isRequested && request(book)}
                    disabled={isRequested}
                  >
                    {isRequested ? <Check className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
                    {buttonText}
                  </button>
                } 
              />
            );
          })}
        </div>
      ) : (
        <Empty title="No books found" text="Try a broader keyword or clear filters." />
      )}
    </div>
  );
};

export default BookSearch;
