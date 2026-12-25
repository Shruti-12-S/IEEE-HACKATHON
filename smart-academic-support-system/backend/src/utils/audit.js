import AuditLog from "../models/AuditLog.js";

export const logAudit = async ({ req, action, targetType, targetLabel = "", details = "" }) => {
  try {
    if (!req?.user) return;
    await AuditLog.create({
      actor: req.user._id,
      actorName: req.user.name || req.user.email || "Admin",
      action,
      targetType,
      targetLabel,
      details
    });
  } catch (err) {
    console.warn("Audit log write skipped:", err.message);
  }
};
