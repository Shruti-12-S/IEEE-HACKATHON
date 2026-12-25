import { useEffect, useState } from "react";
import { CheckCircle2, Clock, RefreshCw, BookOpen, User, XCircle, Tag } from "lucide-react";
import { api } from "../api/client";
import { Empty, ErrorBox, Loading } from "../components/State";

const getInitials = (name) => {
  if (!name) return "?";
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
};

const getAvatarColor = (name) => {
  if (!name) return "bg-[#F5F1E6]/70 text-[#5A5A55]";
  const colors = [
    "bg-[#6EC1FF]/20 text-[#0369A1] border border-[#6EC1FF]/35",
    "bg-[#E8C4FF]/30 text-[#6B21A8] border border-[#E8C4FF]/50",
    "bg-[#8BD35F]/20 text-[#2F6B1E] border border-[#8BD35F]/40",
    "bg-pink-50 text-pink-700 border border-pink-200/40",
    "bg-[#F5E01A]/30 text-[#6B5B00] border border-[#F5E01A]/50",
    "bg-purple-50 text-purple-700 border border-purple-200/40",
    "bg-cyan-50 text-cyan-700 border border-cyan-200/40"
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

const statusTone = {
  active: "bg-[#F5E01A]/35 text-[#6B5B00] border border-[#E5C800]/40",
  fulfilled: "bg-[#8BD35F]/25 text-[#2F6B1E] border border-[#8BD35F]/40",
  cancelled: "bg-slate-200/70 text-[#5A5A55] border border-[#2A2A28]/10"
};

const statusDot = {
  active: "bg-[#C7AC00]",
  fulfilled: "bg-[#4D8B2A]",
  cancelled: "bg-slate-500"
};

const AdminReservations = () => {
  const [reservations, setReservations] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [rowFeedback, setRowFeedback] = useState({});
  const load = () =>
    api("/reservations/all")
      .then(setReservations)
      .catch((err) => setError(err.message));

  useEffect(() => { load(); }, []);

  const update = async (id, action) => {
    setMessage("");
    setError("");
    setRowFeedback((prev) => ({ ...prev, [id]: null }));
    try {
      await api(`/reservations/${id}/${action}`, { method: "PATCH" });
      const msg = action === "fulfill" ? "Reservation fulfilled." : "Reservation cancelled.";
      setRowFeedback((prev) => ({ ...prev, [id]: { type: "success", text: msg } }));
      setMessage(action === "fulfill" ? "Reservation fulfilled and student notified." : "Reservation cancelled and student notified.");
      load();
    } catch (err) {
      setRowFeedback((prev) => ({ ...prev, [id]: { type: "error", text: err.message } }));
    }
  };

  if (!reservations) return <Loading label="Loading reservations" />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#2A2A28] tracking-tight">Reservation Queue Builder</h2>
          <p className="text-xs sm:text-sm text-[#5A5A55] mt-1">Fulfill reservations as copy instances restore, or cancel stale requests in the queue.</p>
        </div>
        <button className="btn-secondary shrink-0 py-2 px-3.5 shadow-sm text-xs font-bold" onClick={load}>
          <RefreshCw className="h-4 w-4 text-[#5A5A55]" /> Refresh Queue
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-[#8BD35F]/60 bg-[#8BD35F]/20 p-4 text-sm font-semibold text-[#2A2A28] shadow-sm">
          {message}
        </div>
      )}
      {error && <ErrorBox message={error} />}

      {reservations.length ? (
        <div className="min-w-0 w-full overflow-x-auto rounded-2xl border border-[#2A2A28]/10 bg-white shadow-[0_6px_18px_rgba(42,42,40,0.05)]">
          <table className="w-full min-w-[920px] text-left text-sm border-collapse">
            <thead className="border-b border-[#2A2A28]/10 bg-[#F5F1E6]/70 text-[11px] font-bold uppercase tracking-wider text-[#5A5A55]">
              <tr>
                <th className="px-4 py-3.5 whitespace-nowrap">Student / Requester</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Reserved Book</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Availability</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Queue Spot</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Status</th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2A28]/5">
              {reservations.map((reservation) => (
                <tr className="align-middle transition hover:bg-[#F5F1E6]/40" key={reservation._id}>
                  {/* Student */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 select-none ${getAvatarColor(reservation.student?.name)}`}>
                        {getInitials(reservation.student?.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#2A2A28] leading-tight">{reservation.student?.name || "Unknown Student"}</p>
                        <p className="text-xs text-[#5A5A55] font-medium mt-0.5">{reservation.student?.email || "No email"}</p>
                      </div>
                    </div>
                  </td>

                  {/* Book */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-[#6EC1FF]/20 border border-[#6EC1FF]/35 flex items-center justify-center text-[#0369A1] shrink-0">
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <span className="max-w-[260px] truncate font-semibold text-[#2A2A28]" title={reservation.book?.title}>{reservation.book?.title || "Unknown Book"}</span>
                    </div>
                  </td>

                  {/* Availability */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                      reservation.book?.availableCopies > 0 ? "bg-[#8BD35F]/20 text-[#2F6B1E] border border-[#8BD35F]/40" : "bg-[#FF7A5C]/15 text-[#B42318] border border-[#FF7A5C]/30"
                    }`}>
                      {reservation.book?.availableCopies ?? 0} / {reservation.book?.totalCopies ?? 0} available
                    </span>
                  </td>

                  {/* Queue Position */}
                  <td className="px-4 py-3.5 text-xs font-bold text-[#2A2A28] whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#F5F1E6] px-2.5 py-0.5 border border-[#2A2A28]/10 text-[#2A2A28]">
                      #{reservation.queuePosition}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold leading-5 capitalize ${statusTone[reservation.status] || "bg-[#F5F1E6] text-[#5A5A55]"}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${statusDot[reservation.status] || "bg-[#5A5A55]"}`} />
                      {reservation.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="flex flex-col items-end gap-1.5">
                      <div className="flex gap-2 justify-end">
                        {reservation.status === "active" && (
                          <>
                            <button
                              onClick={() => update(reservation._id, "fulfill")}
                              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                                (reservation.book?.availableCopies ?? 0) < 1
                                  ? "border border-[#FF7A5C]/40 bg-[#FF7A5C]/10 text-[#B42318] hover:bg-[#FF7A5C]/20"
                                  : "bg-[#2A2A28] text-white hover:bg-[#2A2A28]/90"
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Fulfill
                            </button>
                            <button
                              onClick={() => update(reservation._id, "cancel")}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#FF7A5C]/30 bg-[#FF7A5C]/15 px-3 py-1.5 text-xs font-bold text-[#B42318] hover:bg-[#FF7A5C]/15 transition"
                            >
                              <XCircle className="h-3.5 w-3.5" /> Cancel
                            </button>
                          </>
                        )}
                        {reservation.status !== "active" && (
                          <span className="text-xs text-[#5A5A55] font-medium italic select-none capitalize">
                            {reservation.status}
                          </span>
                        )}
                      </div>
                      {rowFeedback[reservation._id]?.text && (
                        <p className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${rowFeedback[reservation._id].type === "error" ? "bg-[#FF7A5C]/15 text-[#B42318]" : "bg-[#8BD35F]/20 text-[#2F6B1E]"}`}>
                          {rowFeedback[reservation._id].text}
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
        <Empty title="No active reservations" text="Reservations will populate as students join book waitlists." />
      )}
    </div>
  );
};

export default AdminReservations;
