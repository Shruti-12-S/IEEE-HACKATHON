import Book from "../models/Book.js";
import IssueRequest from "../models/IssueRequest.js";
import Reservation from "../models/Reservation.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Aggregates library KPIs, chart distributions, overdue fines, and recent activity for the admin dashboard.
export const adminReport = asyncHandler(async (req, res) => {
  const today = new Date();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  // Run all independent counts, queries, and MongoDB aggregations in parallel for fast response times.
  const [
    totalBooks,
    issuedBooks,
    overdueBooks,
    activeStudents,
    pendingRequests,
    popularBooks,
    activeReservations,
    inventory,
    lowStockBooks,
    unavailableBooks,
    pendingIssueRequests,
    overdueIssueList,
    activeReservationList,
    recentIssueRequests,
    categoryDistribution,
    requestStatusDistribution,
    reservationStatusDistribution,
    topAuthors,
    issueTrend,
    departmentActivity,
    newStudentsThisWeek
  ] = await Promise.all([
    Book.countDocuments(),
    IssueRequest.countDocuments({ status: { $in: ["approved", "return_requested"] } }),
    IssueRequest.countDocuments({ status: { $in: ["approved", "return_requested"] }, dueDate: { $lt: today } }),
    User.countDocuments({ role: "student", isActive: true }),
    IssueRequest.countDocuments({ status: "pending" }),
    Book.find().sort({ issueCount: -1, averageRating: -1 }).limit(5),
    Reservation.countDocuments({ status: "active" }),
    Book.aggregate([
      {
        $group: {
          _id: null,
          totalCopies: { $sum: "$totalCopies" },
          availableCopies: { $sum: "$availableCopies" },
          issuedCopies: { $sum: { $subtract: ["$totalCopies", "$availableCopies"] } },
          averageRating: { $avg: "$averageRating" }
        }
      }
    ]),
    Book.find({ availableCopies: { $lte: 2 } }).sort({ availableCopies: 1, issueCount: -1 }).limit(6),
    Book.find({ availableCopies: 0 }).sort({ issueCount: -1 }).limit(6),
    IssueRequest.find({ status: "pending" }).populate("book", "title author").populate("student", "name email department").sort({ createdAt: -1 }).limit(6),
    IssueRequest.find({ status: { $in: ["approved", "return_requested"] }, dueDate: { $lt: today } }).populate("book", "title author").populate("student", "name email department").sort({ dueDate: 1 }),
    Reservation.find({ status: "active" }).populate("book", "title availableCopies totalCopies").populate("student", "name email").sort({ createdAt: 1 }).limit(6),
    IssueRequest.find().populate("book", "title").populate("student", "name").sort({ createdAt: -1 }).limit(8),
    Book.aggregate([{ $group: { _id: "$category", value: { $sum: 1 } } }, { $sort: { value: -1 } }, { $limit: 8 }]),
    IssueRequest.aggregate([{ $group: { _id: "$status", value: { $sum: 1 } } }, { $sort: { value: -1 } }]),
    Reservation.aggregate([{ $group: { _id: "$status", value: { $sum: 1 } } }, { $sort: { value: -1 } }]),
    Book.aggregate([{ $group: { _id: "$author", value: { $sum: "$issueCount" }, titles: { $sum: 1 } } }, { $sort: { value: -1, titles: -1 } }, { $limit: 8 }]),
    // Group issue requests by year-month using requestedAt (falling back to createdAt for older records).
    IssueRequest.aggregate([
      {
        $project: {
          date: { $ifNull: ["$requestedAt", "$createdAt"] }
        }
      },
      {
        $group: {
          _id: { year: { $year: "$date" }, month: { $month: "$date" } },
          value: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]),
    IssueRequest.aggregate([
      { $lookup: { from: "users", localField: "student", foreignField: "_id", as: "studentInfo" } },
      { $unwind: "$studentInfo" },
      { $group: { _id: "$studentInfo.department", value: { $sum: 1 } } },
      { $sort: { value: -1 } },
      { $limit: 8 }
    ]),
    User.countDocuments({ role: "student", createdAt: { $gte: weekAgo } })
  ]);

  // Build a continuous 6-month trend array (zero-padding empty months).
  // If all seeded data is older than 6 months, fall back to the 6 most recent active months so the chart isn't empty.
  const trendMap = new Map(
    issueTrend.map((item) => [`${item._id.year}-${String(item._id.month).padStart(2, "0")}`, item.value])
  );
  const lastSixMonths = Array.from({ length: 6 }, (_, idx) => {
    const d = new Date(today.getFullYear(), today.getMonth() - (5 - idx), 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    return { label: key, value: trendMap.get(key) || 0 };
  });
  const hasRecentData = lastSixMonths.some((m) => m.value > 0);
  const formattedTrend = hasRecentData
    ? lastSixMonths
    : issueTrend.slice(-6).map((item) => ({
        label: `${item._id.year}-${String(item._id.month).padStart(2, "0")}`,
        value: item.value
      }));
  const inv = inventory[0] || {};
  const utilizationRate = inv.totalCopies ? Math.round(((inv.issuedCopies || 0) / inv.totalCopies) * 100) : 0;
  // Sum estimated fines (Rs. 5/day overdue) across all unsettled overdue loans, skipping paid or waived ones.
  const estimatedFineExposure = overdueIssueList.reduce((sum, issue) => {
    if (issue.fineStatus === "paid" || issue.fineStatus === "waived") return sum;
    const days = Math.max(1, Math.ceil((today.getTime() - issue.dueDate.getTime()) / (24 * 60 * 60 * 1000)));
    return sum + days * 5;
  }, 0);

  res.json({
    totalBooks,
    issuedBooks,
    overdueBooks,
    activeStudents,
    pendingRequests,
    activeReservations,
    newStudentsThisWeek,
    totalCopies: inv.totalCopies || 0,
    availableCopies: inv.availableCopies || 0,
    issuedCopies: inv.issuedCopies || 0,
    averageRating: Number((inv.averageRating || 0).toFixed(1)),
    utilizationRate,
    estimatedFineExposure,
    lowStockCount: lowStockBooks.length,
    unavailableCount: unavailableBooks.length,
    popularBooks,
    lowStockBooks,
    unavailableBooks,
    pendingIssueRequests,
    overdueIssueList: overdueIssueList.slice(0, 6).map((issue) => ({
      ...issue.toObject(),
      daysOverdue: Math.max(1, Math.ceil((today.getTime() - issue.dueDate.getTime()) / (24 * 60 * 60 * 1000)))
    })),
    activeReservationList,
    recentIssueRequests,
    categoryDistribution: categoryDistribution.map((item) => ({ label: item._id || "Uncategorized", value: item.value })),
    requestStatusDistribution: requestStatusDistribution.map((item) => ({ label: item._id || "unknown", value: item.value })),
    reservationStatusDistribution: reservationStatusDistribution.map((item) => ({ label: item._id || "unknown", value: item.value })),
    topAuthors: topAuthors.map((item) => ({ label: item._id || "Unknown author", value: item.value, titles: item.titles })),
    issueTrend: formattedTrend,
    departmentActivity: departmentActivity.map((item) => ({ label: item._id || "Unknown department", value: item.value })),
    chart: [
      { label: "Total Books", value: totalBooks },
      { label: "Issued", value: issuedBooks },
      { label: "Overdue", value: overdueBooks },
      { label: "Students", value: activeStudents },
      { label: "Reservations", value: activeReservations }
    ]
  });
});
