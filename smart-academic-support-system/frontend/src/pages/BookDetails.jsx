import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import { Empty, ErrorBox, Loading } from "../components/State";

const BookDetails = () => {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [availability, setAvailability] = useState(null);

  useEffect(() => {
    api(`/books/${id}`).then(setBook).catch((err) => setError(err.message));
    api(`/books/${id}/availability`).then(setAvailability).catch(() => {});
  }, [id]);
  if (error && !book) return <ErrorBox message={error} />;
  if (!book) return <Loading label="Loading book details" />;

  const rate = async () => {
    setError("");
    setMessage("");
    try {
      await api(`/books/${id}/rate`, { method: "POST", body: { rating, comment } });
      const refreshed = await api(`/books/${id}`);
      setBook(refreshed);
      setComment("");
      setMessage("Review submitted.");
    } catch (err) {
      setError(err.message || "Failed to submit review.");
    }
  };
  const request = async () => {
    try {
      if (book.availableCopies > 0) await api("/issues/request", { method: "POST", body: { bookId: book._id } });
      else await api("/reservations", { method: "POST", body: { bookId: book._id } });
      setMessage(book.availableCopies > 0 ? "Issue request submitted." : "Reservation created.");
      const refreshed = await api(`/books/${id}/availability`);
      setAvailability(refreshed);
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="grid gap-4 sm:gap-6 lg:grid-cols-[360px_1fr]">
      <img
        className="h-64 sm:h-80 lg:h-96 w-full rounded-2xl border border-[#2A2A28]/10 object-cover"
        src={book.coverUrl || "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=600&q=80"}
        alt={book.title}
      />
      <div className="space-y-4 sm:space-y-5 min-w-0">
        <div className="card">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3">
            <div className="min-w-0"><h2 className="text-xl sm:text-3xl font-bold text-[#2A2A28] break-words">{book.title}</h2><p className="mt-1 text-sm text-[#5A5A55]">{book.author}</p></div>
            <span className="self-start shrink-0 rounded-full bg-[#6EC1FF]/25 px-3 py-1 text-xs sm:text-sm font-bold text-[#0369A1]">{availability?.availableCopies ?? book.availableCopies}/{availability?.totalCopies ?? book.totalCopies} available</span>
          </div>
          {availability && <p className="mt-3 rounded-xl bg-[#F5F1E6]/70 p-3 text-xs sm:text-sm text-[#5A5A55]">Availability check: {availability.available ? "Available for issue" : "Currently unavailable, reservation recommended"} - Shelf {availability.shelfLocation || "not assigned"}</p>}
          {error && <div className="mt-4"><ErrorBox message={error} /></div>}
          {message && <div className="mt-4 rounded-xl border border-[#6EC1FF]/35 bg-[#6EC1FF]/20 p-3 text-xs sm:text-sm font-medium text-[#0369A1]">{message}</div>}
          <p className="mt-4 text-sm sm:text-base text-[#2A2A28] leading-relaxed">{book.description}</p>
          <div className="mt-4 sm:mt-5 grid gap-2 text-xs sm:text-sm sm:grid-cols-3">
            <span><b>Category:</b> {book.category}</span><span><b>Topic:</b> {book.topic}</span><span><b>Shelf:</b> {book.shelfLocation}</span>
          </div>
          <button className="btn-primary mt-5 w-full sm:w-auto" onClick={request}>{book.availableCopies > 0 ? "Request issue" : "Reserve book"}</button>
        </div>
        <div className="card">
          <h3 className="font-bold text-[#2A2A28]">Rate this book</h3>
          <div className="mt-3 grid gap-2.5 sm:gap-3 grid-cols-1 sm:grid-cols-[120px_1fr_auto]">
            <select className="input" value={rating} onChange={(e) => setRating(Number(e.target.value))}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select>
            <input className="input" placeholder="Short review" value={comment} onChange={(e) => setComment(e.target.value)} />
            <button className="btn-primary w-full sm:w-auto" onClick={rate}>Submit</button>
          </div>
        </div>
        <div className="card">
          <h3 className="font-bold">Reviews</h3>
          <div className="mt-3 space-y-3">
            {book.reviews?.length ? book.reviews.map((r) => <div className="rounded-md border border-[#2A2A28]/10 p-3" key={r._id}><p className="font-semibold">{r.rating}/5 by {r.student?.name}</p><p className="text-sm text-[#5A5A55]">{r.comment}</p></div>) : <Empty title="No reviews yet" text="Be the first to rate it." />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;
