import { AlertTriangle, X } from "lucide-react";

const ConfirmModal = ({
  open,
  title = "Confirm action",
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  onConfirm,
  onCancel
}) => {
  if (!open) return null;

  const confirmClasses =
    tone === "danger"
      ? "bg-[#B42318] text-white hover:bg-[#912018]"
      : "bg-[#2A2A28] text-white hover:bg-[#2A2A28]/90";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2A28]/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border-2 border-[#2A2A28] bg-white p-6 shadow-[6px_6px_0px_#2A2A28]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF7A5C]/20 text-[#B42318]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 id="confirm-modal-title" className="text-base font-extrabold text-[#2A2A28]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="rounded-lg p-1 text-[#5A5A55] transition hover:bg-[#F5F1E6] hover:text-[#2A2A28]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#5A5A55]">{message}</p>

        <div className="mt-6 flex justify-end gap-2.5">
          <button type="button" onClick={onCancel} className="btn-secondary px-4 py-2 text-xs">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-xs font-bold transition ${confirmClasses}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
