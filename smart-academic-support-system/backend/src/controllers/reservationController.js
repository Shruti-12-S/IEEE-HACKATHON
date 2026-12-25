import Book from "../models/Book.js";
import IssueRequest from "../models/IssueRequest.js";
import IssuedBook from "../models/IssuedBook.js";
import Notification from "../models/Notification.js";
import Reservation from "../models/Reservation.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { logAudit } from "../utils/audit.js";

export const createReservation = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.body.bookId);
  if (!book) return res.status(404).json({ message: "Book not found" });
  const duplicate = await Reservation.findOne({ student: req.user._id, book: book._id, status: "active" });
  if (duplicate) return res.status(409).json({ message: "You already have an active reservation for this book" });
  const activeCount = await Reservation.countDocuments({ book: book._id, status: "active" });
  const reservation = await Reservation.create({ student: req.user._id, book: book._id, queuePosition: activeCount + 1 });
  res.status(201).json(reservation);
});

export const myReservations = asyncHandler(async (req, res) => {
  res.json(await Reservation.find({ student: req.user._id }).populate("book").sort({ createdAt: -1 }));
});

export const allReservations = asyncHandler(async (req, res) => {
  res.json(await Reservation.find().populate("book").populate("student", "name email").sort({ createdAt: -1 }));
});

export const fulfillReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id).populate("book").populate("student", "name email");
  if (!reservation) return res.status(404).json({ message: "Reservation not found" });
  if (reservation.status !== "active") return res.status(400).json({ message: "Only active reservations can be fulfilled" });

  // Prevent duplicate active issue for the same student & book
  const existingIssue = await IssueRequest.findOne({
    student: reservation.student._id,
    book: reservation.book._id,
    status: { $in: ["pending", "approved", "return_requested"] }
  });
  if (existingIssue) {
    return res.status(409).json({ message: "Student already has an active loan or request for this book." });
  }

  // Atomically hold/decrement the copy so no other student can claim it
  const updatedBook = await Book.findOneAndUpdate(
    { _id: reservation.book._id, availableCopies: { $gt: 0 } },
    { $inc: { availableCopies: -1, issueCount: 1 } },
    { new: true }
  );
  if (!updatedBook) return res.status(400).json({ message: "No copies are available yet" });

  const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const issue = await IssueRequest.create({
    student: reservation.student._id,
    book: reservation.book._id,
    status: "approved",
    approvedAt: new Date(),
    dueDate,
    notes: "Issued automatically from reservation queue"
  });
  await IssuedBook.create({
    issueRequest: issue._id,
    student: reservation.student._id,
    book: reservation.book._id,
    dueDate
  });

  reservation.status = "fulfilled";
  await reservation.save();

  await Notification.create({
    user: reservation.student._id,
    title: "Reservation fulfilled & issued",
    message: `${reservation.book.title} has been assigned to you from the waitlist until ${dueDate.toDateString()}.`,
    type: "success"
  });
  await logAudit({
    req,
    action: "reservation_fulfilled",
    targetType: "reservation",
    targetLabel: reservation.book.title,
    details: `Held & issued to ${reservation.student.name} until ${dueDate.toDateString()} (${updatedBook.availableCopies}/${updatedBook.totalCopies} left)`
  });

  res.json({ reservation, issue });
});

export const cancelReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id).populate("book").populate("student", "name email");
  if (!reservation) return res.status(404).json({ message: "Reservation not found" });
  if (req.user.role !== "admin" && reservation.student._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "You can only cancel your own reservation" });
  }
  if (reservation.status !== "active") return res.status(400).json({ message: "Only active reservations can be cancelled" });

  reservation.status = "cancelled";
  await reservation.save();
  await Notification.create({
    user: reservation.student._id,
    title: "Reservation cancelled",
    message: req.body.notes || `${reservation.book.title} reservation was cancelled by the library.`,
    type: "warning"
  });
  if (req.user.role === "admin") {
    await logAudit({
      req,
      action: "reservation_cancelled",
      targetType: "reservation",
      targetLabel: reservation.book.title,
      details: `Cancelled for ${reservation.student.name}`
    });
  }

  res.json(reservation);
});
