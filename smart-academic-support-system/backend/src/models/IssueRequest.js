import mongoose from "mongoose";

const issueRequestSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    status: { type: String, enum: ["pending", "approved", "rejected", "return_requested", "returned"], default: "pending" },
    requestedAt: { type: Date, default: Date.now },
    approvedAt: Date,
    dueDate: Date,
    returnedAt: Date,
    renewalCount: { type: Number, default: 0 },
    fineAmount: { type: Number, default: 0 },
    fineStatus: { type: String, enum: ["none", "pending", "paid", "waived"], default: "none" },
    reminderSentAt: Date,
    notes: String
  },
  { timestamps: true }
);

issueRequestSchema.index({ student: 1, status: 1 });
issueRequestSchema.index({ book: 1, status: 1 });
issueRequestSchema.index({ status: 1, dueDate: 1 });
issueRequestSchema.index({ createdAt: -1 });

export default mongoose.model("IssueRequest", issueRequestSchema);
