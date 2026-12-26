import Book from "../models/Book.js";
import IssueRequest from "../models/IssueRequest.js";
import Reservation from "../models/Reservation.js";
import Review from "../models/Review.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { logAudit } from "../utils/audit.js";

const escapeRegex = (value = "") => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const listBooks = asyncHandler(async (req, res) => {
  const { q, title, author, category, topic, available, lowStock } = req.query;
  const filter = {};
  if (q) filter.$text = { $search: q };
  if (title) filter.title = new RegExp(escapeRegex(title), "i");
  if (author) filter.author = new RegExp(escapeRegex(author), "i");
  if (category) filter.category = new RegExp(escapeRegex(category), "i");
  if (topic) filter.topic = new RegExp(escapeRegex(topic), "i");
  if (available === "true") filter.availableCopies = { $gt: 0 };
  if (available === "false") filter.availableCopies = 0;
  if (lowStock === "true") filter.$expr = { $lte: ["$availableCopies", 2] };

  const books = await Book.find(filter).sort({ createdAt: -1 });
  res.json(books);
});

export const bookStats = asyncHandler(async (req, res) => {
  const [totalTitles, inventory] = await Promise.all([
    Book.countDocuments(),
    Book.aggregate([
      {
        $group: {
          _id: null,
          totalCopies: { $sum: "$totalCopies" },
          availableCopies: { $sum: "$availableCopies" },
          issuedCopies: { $sum: { $subtract: ["$totalCopies", "$availableCopies"] } },
          lowStock: { $sum: { $cond: [{ $lte: ["$availableCopies", 2] }, 1, 0] } },
          unavailable: { $sum: { $cond: [{ $eq: ["$availableCopies", 0] }, 1, 0] } }
        }
      }
    ])
  ]);

  res.json({
    totalTitles,
    totalCopies: inventory[0]?.totalCopies || 0,
    availableCopies: inventory[0]?.availableCopies || 0,
    issuedCopies: inventory[0]?.issuedCopies || 0,
    lowStock: inventory[0]?.lowStock || 0,
    unavailable: inventory[0]?.unavailable || 0
  });
});

export const getBook = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: "Book not found" });
  const reviews = await Review.find({ book: book._id }).populate("student", "name");
  res.json({ ...book.toObject(), reviews });
});

export const getAvailability = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id).select("title totalCopies availableCopies shelfLocation");
  if (!book) return res.status(404).json({ message: "Book not found" });
  res.json({
    bookId: book._id,
    title: book.title,
    totalCopies: book.totalCopies,
    availableCopies: book.availableCopies,
    shelfLocation: book.shelfLocation,
    available: book.availableCopies > 0,
    action: book.availableCopies > 0 ? "request_issue" : "reserve"
  });
});

const ALLOWED_BOOK_FIELDS = [
  "title",
  "author",
  "isbn",
  "category",
  "topic",
  "description",
  "coverUrl",
  "shelfLocation",
  "tags"
];

const pickAllowedBookFields = (body = {}) => {
  const result = {};
  for (const field of ALLOWED_BOOK_FIELDS) {
    if (body[field] !== undefined) result[field] = body[field];
  }
  return result;
};

export const createBook = asyncHandler(async (req, res) => {
  const totalCopies = Number(req.body.totalCopies ?? 1);
  const availableCopies = Number(req.body.availableCopies ?? totalCopies);
  if (!Number.isInteger(totalCopies) || !Number.isInteger(availableCopies) || totalCopies < 0 || availableCopies < 0) {
    return res.status(400).json({ message: "Inventory counts must be non-negative integers" });
  }
  if (availableCopies > totalCopies) return res.status(400).json({ message: "Available copies cannot exceed total copies" });
  const payload = { ...pickAllowedBookFields(req.body), totalCopies, availableCopies };
  if (typeof payload.isbn === "string" && !payload.isbn.trim()) delete payload.isbn;
  else if (typeof payload.isbn === "string") payload.isbn = payload.isbn.trim();
  const book = await Book.create(payload);
  await logAudit({
    req,
    action: "book_created",
    targetType: "book",
    targetLabel: book.title,
    details: `Added ${book.totalCopies} copies (${book.category || "General"})`
  });
  res.status(201).json(book);
});

export const updateBook = asyncHandler(async (req, res) => {
  const existing = await Book.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: "Book not found" });
  const nextTotal = req.body.totalCopies !== undefined ? Number(req.body.totalCopies) : existing.totalCopies;
  const nextAvailable = req.body.availableCopies !== undefined ? Number(req.body.availableCopies) : existing.availableCopies;
  if (Number.isNaN(nextTotal) || Number.isNaN(nextAvailable) || nextTotal < 0 || nextAvailable < 0) {
    return res.status(400).json({ message: "Inventory counts must be non-negative numbers" });
  }
  if (nextAvailable > nextTotal) {
    return res.status(400).json({ message: "Available copies cannot exceed total copies" });
  }
  const updates = { ...pickAllowedBookFields(req.body), totalCopies: nextTotal, availableCopies: nextAvailable };
  if (typeof updates.isbn === "string" && !updates.isbn.trim()) {
    updates.$unset = { ...(updates.$unset || {}), isbn: 1 };
    delete updates.isbn;
  } else if (typeof updates.isbn === "string") {
    updates.isbn = updates.isbn.trim();
  }
  const book = await Book.findByIdAndUpdate(
    req.params.id,
    updates,
    { new: true, runValidators: true }
  );
  await logAudit({
    req,
    action: "book_updated",
    targetType: "book",
    targetLabel: book.title,
    details: `Copies ${book.availableCopies}/${book.totalCopies}`
  });
  res.json(book);
});

export const adjustInventory = asyncHandler(async (req, res) => {
  const { totalDelta = 0, availableDelta = 0 } = req.body;
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: "Book not found" });

  const nextTotal = book.totalCopies + Number(totalDelta);
  const nextAvailable = book.availableCopies + Number(availableDelta);
  const currentlyIssued = book.totalCopies - book.availableCopies;
  if (nextTotal < 0 || nextAvailable < 0) return res.status(400).json({ message: "Inventory cannot be negative" });
  if (nextTotal < currentlyIssued) {
    return res.status(400).json({ message: `Cannot reduce total copies below ${currentlyIssued} currently issued copies` });
  }
  if (nextAvailable > nextTotal) return res.status(400).json({ message: "Available copies cannot exceed total copies" });

  book.totalCopies = nextTotal;
  book.availableCopies = nextAvailable;
  await book.save();
  await logAudit({
    req,
    action: "inventory_adjusted",
    targetType: "inventory",
    targetLabel: book.title,
    details: `Delta total ${totalDelta >= 0 ? "+" : ""}${totalDelta}, available ${availableDelta >= 0 ? "+" : ""}${availableDelta} → ${book.availableCopies}/${book.totalCopies}`
  });
  res.json(book);
});

export const deleteBook = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: "Book not found" });

  const [activeIssues, activeReservations] = await Promise.all([
    IssueRequest.countDocuments({ book: book._id, status: { $in: ["pending", "approved", "return_requested"] } }),
    Reservation.countDocuments({ book: book._id, status: "active" })
  ]);
  if (activeIssues > 0 || activeReservations > 0) {
    return res.status(409).json({
      message: `Cannot delete "${book.title}" while ${activeIssues} active issue(s) and ${activeReservations} active reservation(s) exist.`
    });
  }

  await book.deleteOne();
  await logAudit({
    req,
    action: "book_deleted",
    targetType: "book",
    targetLabel: book.title,
    details: `Removed from catalog (${book.isbn || "no ISBN"})`
  });
  res.json({ message: "Book deleted" });
});

export const bulkImportBooks = asyncHandler(async (req, res) => {
  const rows = Array.isArray(req.body.books) ? req.body.books : [];
  if (!rows.length) return res.status(400).json({ message: "No books provided for import" });

  const valid = [];
  const errors = [];
  rows.forEach((row, index) => {
    const title = String(row.title || "").trim();
    const author = String(row.author || "").trim();
    const category = String(row.category || "").trim();
    const topic = String(row.topic || category || "General").trim();
    if (!title || !author || !category) {
      errors.push(`Row ${index + 1}: title, author, and category are required`);
      return;
    }
    const totalCopies = Math.max(0, Number(row.totalCopies ?? 1) || 1);
    const availableCopies = Math.min(
      totalCopies,
      Math.max(0, row.availableCopies !== undefined && row.availableCopies !== "" ? Number(row.availableCopies) : totalCopies)
    );
    const cleanIsbn = String(row.isbn || "").trim();
    valid.push({
      title,
      author,
      ...(cleanIsbn ? { isbn: cleanIsbn } : {}),
      category,
      topic,
      totalCopies,
      availableCopies,
      shelfLocation: String(row.shelfLocation || "").trim(),
      coverUrl: String(row.coverUrl || "").trim(),
      description: String(row.description || "").trim(),
      tags: Array.isArray(row.tags)
        ? row.tags
        : String(row.tags || "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
    });
  });

  const inserted = valid.length ? await Book.insertMany(valid, { ordered: false }) : [];

  await logAudit({
    req,
    action: "books_bulk_imported",
    targetType: "inventory",
    targetLabel: `${inserted.length} books`,
    details: `Imported ${inserted.length}, skipped ${errors.length}`
  });

  res.status(201).json({
    insertedCount: inserted.length,
    skippedCount: errors.length,
    errors: errors.slice(0, 10)
  });
});

export const rateBook = asyncHandler(async (req, res) => {
  const rating = Number(req.body.rating);
  const comment = typeof req.body.comment === "string" ? req.body.comment.trim() : undefined;
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be a number between 1 and 5" });
  }
  const review = await Review.findOneAndUpdate(
    { student: req.user._id, book: req.params.id },
    { rating, ...(comment !== undefined ? { comment } : {}) },
    { upsert: true, new: true, runValidators: true }
  );
  const stats = await Review.aggregate([
    { $match: { book: review.book } },
    { $group: { _id: "$book", averageRating: { $avg: "$rating" }, ratingCount: { $sum: 1 } } }
  ]);
  if (stats[0]) await Book.findByIdAndUpdate(review.book, stats[0]);
  res.json(review);
});
