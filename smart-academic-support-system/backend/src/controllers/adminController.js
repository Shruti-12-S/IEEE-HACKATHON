import AuditLog from "../models/AuditLog.js";
import IssueRequest from "../models/IssueRequest.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { logAudit } from "../utils/audit.js";

const daysBetween = (from, to) => Math.ceil((from.getTime() - to.getTime()) / (24 * 60 * 60 * 1000));
const calcFine = (dueDate, asOf = new Date(), rate = 5) => {
  if (!dueDate || dueDate >= asOf) return 0;
  return Math.max(1, daysBetween(asOf, dueDate)) * rate;
};

export const listStudents = asyncHandler(async (req, res) => {
  const { q = "", department = "", status = "all" } = req.query;
  const filter = { role: "student" };
  if (department) {
    const escaped = department.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.department = new RegExp(`^${escaped}$`, "i");
  }
  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  let students = await User.find(filter)
    .select("name email studentId department year isActive interests createdAt")
    .sort({ createdAt: -1 });

  if (q.trim()) {
    const needle = q.trim().toLowerCase();
    students = students.filter((s) =>
      [s.name, s.email, s.studentId, s.department]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(needle))
    );
  }

  const studentIds = students.map((s) => s._id);
  const issues = await IssueRequest.find({ student: { $in: studentIds } }).select(
    "student status dueDate returnedAt fineAmount fineStatus"
  );

  const now = new Date();
  const statsByStudent = new Map();
  for (const issue of issues) {
    const key = issue.student.toString();
    const entry = statsByStudent.get(key) || {
      activeLoans: 0,
      overdueCount: 0,
      totalBorrowed: 0,
      pendingFines: 0,
      paidOrWaivedFines: 0
    };
    if (["approved", "return_requested", "returned"].includes(issue.status)) {
      entry.totalBorrowed += 1;
    }
    const isActive = ["approved", "return_requested"].includes(issue.status);
    if (isActive) {
      entry.activeLoans += 1;
      if (issue.dueDate && issue.dueDate < now) {
        entry.overdueCount += 1;
        if (issue.fineStatus !== "paid" && issue.fineStatus !== "waived") {
          entry.pendingFines += calcFine(issue.dueDate, now);
        }
      }
    } else if (issue.status === "returned") {
      const recorded = issue.fineAmount || (issue.dueDate && issue.returnedAt ? calcFine(issue.dueDate, issue.returnedAt) : 0);
      if (recorded > 0) {
        if (issue.fineStatus === "paid" || issue.fineStatus === "waived") {
          entry.paidOrWaivedFines += recorded;
        } else {
          entry.pendingFines += recorded;
        }
      }
    }
    statsByStudent.set(key, entry);
  }

  const allDepartments = await User.distinct("department", { role: "student", department: { $ne: "" } });

  res.json({
    departments: allDepartments.filter(Boolean).sort(),
    students: students.map((s) => ({
      ...s.toObject(),
      ...(statsByStudent.get(s._id.toString()) || {
        activeLoans: 0,
        overdueCount: 0,
        totalBorrowed: 0,
        pendingFines: 0,
        paidOrWaivedFines: 0
      })
    }))
  });
});

export const toggleStudentStatus = asyncHandler(async (req, res) => {
  const student = await User.findOne({ _id: req.params.id, role: "student" });
  if (!student) return res.status(404).json({ message: "Student not found" });

  const nextStatus = typeof req.body.isActive === "boolean" ? req.body.isActive : !student.isActive;
  student.isActive = nextStatus;
  await student.save();

  await Notification.create({
    user: student._id,
    title: nextStatus ? "Account reactivated" : "Account deactivated",
    message: nextStatus
      ? "Your CampusShelf student account has been reactivated by the library administrator."
      : "Your CampusShelf student account has been temporarily deactivated. Please contact the library desk.",
    type: nextStatus ? "success" : "warning"
  });

  await logAudit({
    req,
    action: nextStatus ? "student_activated" : "student_deactivated",
    targetType: "student",
    targetLabel: student.name,
    details: `${student.email} (${student.studentId || "no ID"}) set to ${nextStatus ? "active" : "inactive"}`
  });

  res.json({
    _id: student._id,
    name: student.name,
    email: student.email,
    isActive: student.isActive
  });
});

export const listAuditLogs = asyncHandler(async (req, res) => {
  const { targetType = "all", q = "", limit = 60 } = req.query;
  const filter = {};
  if (targetType && targetType !== "all") filter.targetType = targetType;

  let logs = await AuditLog.find(filter)
    .sort({ createdAt: -1 })
    .limit(Math.min(200, Math.max(10, Number(limit) || 60)));

  if (q.trim()) {
    const needle = q.trim().toLowerCase();
    logs = logs.filter((log) =>
      [log.actorName, log.action, log.targetType, log.targetLabel, log.details]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(needle))
    );
  }

  res.json(logs);
});
