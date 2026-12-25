import { useEffect, useState } from "react";
import { api } from "../api/client";
import { Empty, ErrorBox, Loading } from "../components/State";
import { fmtDate } from "../utils/format";

const StudentReservations = () => {
  const [reservations, setReservations] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const load = () => api("/reservations/my").then(setReservations).catch((err) => setError(err.message));

  useEffect(() => { load(); }, []);
  if (!reservations) return <Loading label="Loading reservations" />;

  const cancel = async (id) => {
    setMessage("");
    setError("");
    try {
      await api(`/reservations/${id}/cancel`, { method: "PATCH", body: { notes: "Cancelled by student" } });
      setMessage("Reservation cancelled.");
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#2A2A28]">My Reservations</h2>
        <p className="text-xs sm:text-sm text-[#5A5A55]">Track unavailable books you reserved and your queue position.</p>
      </div>
      {message && <div className="rounded-xl border border-[#8BD35F]/50 bg-[#8BD35F]/20 p-3 text-xs sm:text-sm font-semibold text-[#2F6B1E]">{message}</div>}
      {error && <ErrorBox message={error} />}
      {reservations.length ? (
        <div className="grid gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {reservations.map((reservation) => (
            <div className="card min-w-0" key={reservation._id}>
              <div className="flex items-start justify-between gap-2.5">
                <div className="min-w-0">
                  <h3 className="font-bold text-[#2A2A28] break-words">{reservation.book?.title}</h3>
                  <p className="text-xs sm:text-sm text-[#5A5A55] truncate">{reservation.book?.author}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[#E8C4FF]/60 px-2.5 py-1 text-[11px] font-bold capitalize text-[#2A2A28]">{reservation.status}</span>
              </div>
              <p className="mt-3 text-xs sm:text-sm text-[#5A5A55]">Queue position: #{reservation.queuePosition}</p>
              <p className="text-xs sm:text-sm text-[#5A5A55]">Available copies: {reservation.book?.availableCopies}/{reservation.book?.totalCopies}</p>
              <p className="text-xs sm:text-sm text-[#5A5A55]">Reserved on {fmtDate(reservation.createdAt)}</p>
              {reservation.status === "active" && <button className="btn-secondary mt-4 w-full sm:w-auto text-[#B42318]" onClick={() => cancel(reservation._id)}>Cancel reservation</button>}
            </div>
          ))}
        </div>
      ) : <Empty title="No reservations" text="Reserve unavailable books from the book search page." />}
    </div>
  );
};

export default StudentReservations;
