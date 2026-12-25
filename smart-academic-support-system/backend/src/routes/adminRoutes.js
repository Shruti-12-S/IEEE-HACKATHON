import express from "express";
import { listAuditLogs, listStudents, toggleStudentStatus } from "../controllers/adminController.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.use(protect, requireRole("admin"));
router.get("/students", listStudents);
router.patch("/students/:id/status", toggleStudentStatus);
router.get("/audit-logs", listAuditLogs);

export default router;
