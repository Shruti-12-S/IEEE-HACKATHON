import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    actorName: { type: String, required: true },
    action: { type: String, required: true },
    targetType: {
      type: String,
      enum: ["book", "issue", "reservation", "student", "inventory", "fine", "reminder"],
      required: true
    },
    targetLabel: { type: String, default: "" },
    details: { type: String, default: "" }
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });

export default mongoose.model("AuditLog", auditLogSchema);
