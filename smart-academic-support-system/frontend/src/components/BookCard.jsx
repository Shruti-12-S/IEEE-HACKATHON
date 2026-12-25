import { BookOpen, Star } from "lucide-react";
import { Link } from "react-router-dom";

const BookCard = ({ book, action }) => (
  <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#2A2A28]/10 bg-white shadow-[0_6px_18px_rgba(42,42,40,0.05)] transition hover:shadow-[0_10px_24px_rgba(42,42,40,0.08)]">
    <img src={book.coverUrl || "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=600&q=80"} alt={book.title} className="h-40 w-full object-cover" />
    <div className="flex flex-1 flex-col p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link to={`/books/${book._id}`} className="font-semibold text-[#2A2A28] hover:text-[#0369A1] transition-colors">{book.title}</Link>
          <p className="text-sm text-[#5A5A55]">{book.author}</p>
        </div>
        <span className="shrink-0 rounded-full bg-[#6EC1FF]/25 px-2.5 py-1 text-xs font-bold text-[#0369A1]">{book.category}</span>
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-[#5A5A55]">{book.description}</p>
      {book.reason && <p className="mt-3 rounded-xl bg-[#F5E01A]/20 border border-[#E5C800]/30 p-2.5 text-xs font-medium text-[#2A2A28]">{book.reason}</p>}
      <div className="mt-4 flex items-center justify-between text-sm font-semibold">
        <span className={book.availableCopies > 0 ? "text-[#2F6B1E]" : "text-[#B42318]"}>
          {book.availableCopies > 0 ? `${book.availableCopies} available` : "Reserve only"}
        </span>
        <span className="flex items-center gap-1 text-[#C7AC00]"><Star className="h-4 w-4 fill-current" /> {book.averageRating?.toFixed?.(1) || "0.0"}</span>
      </div>
      {typeof book.score === "number" && <p className="mt-2 text-xs font-semibold text-[#5A5A55]">Match score: {book.score}</p>}
      <div className="mt-4 flex gap-2">
        <Link to={`/books/${book._id}`} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#2A2A28]/15 bg-[#F5F1E6]/60 px-3 py-2 text-sm font-semibold text-[#2A2A28] transition hover:bg-[#F5F1E6]"><BookOpen className="h-4 w-4" /> Details</Link>
        {action}
      </div>
    </div>
  </div>
);

export default BookCard;
