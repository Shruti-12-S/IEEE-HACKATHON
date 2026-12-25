import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { ErrorBox } from "../components/State";
import { ArrowLeft, BookOpen, CheckCircle2, KeyRound, Mail, ShieldAlert } from "lucide-react";

const ArrowBadge = () => (
  <span
    aria-hidden="true"
    className="ml-2.5 flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full border-[1.75px] border-[#2A2A28] text-[#2A2A28] transition-transform duration-150 group-hover:translate-x-0.5"
  >
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
      <path
        d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
        stroke="#2A2A28"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </span>
);

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", studentId: "", newPassword: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await api("/auth/forgot-password", {
        method: "POST",
        body: {
          email: form.email.trim(),
          studentId: form.studentId.trim(),
          newPassword: form.newPassword
        }
      });
      setSuccess(res.message || "Password reset successful!");
      setForm({ email: "", studentId: "", newPassword: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex min-h-screen flex-col overflow-x-clip bg-[#F5F1E6] text-[#2A2A28]"
      style={{
        backgroundColor: "#F5F1E6",
        backgroundImage:
          "radial-gradient(circle at 14% 20%, rgba(232, 196, 255, 0.45) 0%, transparent 38%), radial-gradient(circle at 86% 80%, rgba(139, 211, 95, 0.34) 0%, transparent 38%), radial-gradient(circle at 84% 16%, rgba(245, 224, 26, 0.32) 0%, transparent 32%)",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      {/* Top Floating Brand Bar */}
      <header className="px-3 sm:px-6 pt-3 sm:pt-5">
        <div className="mx-auto flex max-w-[1100px] items-center justify-between rounded-full border-2 border-[#2A2A28] bg-white/95 px-3 sm:px-6 py-2 sm:py-2.5 shadow-[0_8px_24px_rgba(42,42,40,0.08)] backdrop-blur-md">
          <Link to="/" className="group flex items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-[#F5E01A] border-2 border-[#2A2A28] shadow-[2px_2px_0px_#2A2A28] transition-transform duration-200 group-hover:-rotate-6">
              <BookOpen className="h-4.5 w-4.5 sm:h-5 sm:w-5 text-[#2A2A28]" strokeWidth={2.5} />
            </div>
            <span
              className="text-[17px] sm:text-[22px] font-extrabold tracking-tight leading-none text-[#2A2A28]"
              style={{ fontFamily: '"Shantell Sans", Inter, cursive, sans-serif' }}
            >
              Campus
              <span className="ml-0.5 inline-block -rotate-1 rounded-md sm:rounded-lg border-2 border-[#2A2A28] bg-[#8BD35F] px-1 sm:px-1.5 py-0.5 shadow-[2px_2px_0px_#2A2A28]">
                Shelf
              </span>
            </span>
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F1E6] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#2A2A28] transition hover:bg-[#E8C4FF]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to Login</span>
            <span className="sm:hidden">Login</span>
          </Link>
        </div>
      </header>

      {/* Main Reset Card */}
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md rounded-[28px] border-2 border-[#2A2A28] bg-white p-6 sm:p-8 shadow-[6px_6px_0px_#2A2A28]">
          {success ? (
            <div className="py-4 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#2A2A28] bg-[#8BD35F] text-[#2A2A28] shadow-[3px_3px_0px_#2A2A28]">
                <CheckCircle2 className="h-9 w-9" strokeWidth={2.4} />
              </div>
              <h1
                className="text-[28px] sm:text-[32px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#2A2A28]"
                style={{ fontFamily: '"Shantell Sans", Inter, cursive, sans-serif' }}
              >
                Password Reset!
              </h1>
              <p className="mt-2.5 text-sm font-medium text-[#5A5A55] leading-relaxed">
                {success}
              </p>
              <button
                onClick={() => navigate("/login")}
                className="group mt-7 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#8BD35F] px-6 text-[15px] font-bold text-[#2A2A28] transition-all duration-150 hover:brightness-95 active:scale-[0.98]"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                <span>Back to Login</span>
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="mb-2">
                <span
                  className="inline-block -rotate-1 rounded-full bg-[#6EC1FF] px-3 py-1 text-xs font-bold text-[#2A2A28]"
                  style={{ fontFamily: '"JetBrains Mono", monospace' }}
                >
                  Account Recovery
                </span>
                <h1
                  className="mt-3 text-[28px] sm:text-[34px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#2A2A28]"
                  style={{ fontFamily: '"Shantell Sans", Inter, cursive, sans-serif' }}
                >
                  Reset Password
                </h1>
                <p className="mt-1.5 text-sm font-medium text-[#5A5A55]">
                  Verify your email and Student ID to set a new password.
                </p>
              </div>

              {error && (
                <div>
                  <ErrorBox message={error} />
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-[#2A2A28]">Email Address</label>
                <div className="relative mt-1.5">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#5A5A55]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <input
                    type="email"
                    className="w-full rounded-xl border-2 border-[#2A2A28]/25 bg-[#F5F1E6]/50 py-2.5 pl-10 pr-3.5 text-sm font-medium text-[#2A2A28] outline-none transition focus:border-[#2A2A28] focus:bg-white focus:ring-2 focus:ring-[#E8C4FF]"
                    placeholder="student@sass.edu"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#2A2A28]">Student ID</label>
                <div className="relative mt-1.5">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#5A5A55]">
                    <ShieldAlert className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    className="w-full rounded-xl border-2 border-[#2A2A28]/25 bg-[#F5F1E6]/50 py-2.5 pl-10 pr-3.5 text-sm font-medium text-[#2A2A28] outline-none transition focus:border-[#2A2A28] focus:bg-white focus:ring-2 focus:ring-[#E8C4FF]"
                    placeholder="e.g., STU1001"
                    value={form.studentId}
                    onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#2A2A28]">New Password</label>
                <div className="relative mt-1.5">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#5A5A55]">
                    <KeyRound className="h-4 w-4" />
                  </span>
                  <input
                    type="password"
                    className="w-full rounded-xl border-2 border-[#2A2A28]/25 bg-[#F5F1E6]/50 py-2.5 pl-10 pr-3.5 text-sm font-medium text-[#2A2A28] outline-none transition focus:border-[#2A2A28] focus:bg-white focus:ring-2 focus:ring-[#E8C4FF]"
                    placeholder="At least 6 characters"
                    value={form.newPassword}
                    onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group mt-2 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#E8C4FF] px-6 text-[15px] font-bold text-[#2A2A28] transition-all duration-150 hover:brightness-95 active:scale-[0.98] disabled:opacity-50"
              >
                <span>{loading ? "Verifying..." : "Update Password"}</span>
                {!loading && <ArrowBadge />}
              </button>

              <p className="mt-6 border-t border-[#2A2A28]/10 pt-5 text-center text-sm font-medium text-[#5A5A55]">
                Remembered your password?{" "}
                <Link
                  className="font-bold text-[#2A2A28] underline decoration-[#8BD35F] decoration-4 underline-offset-4 hover:decoration-[#F5E01A] transition-colors"
                  to="/login"
                >
                  Log in
                </Link>
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};

export default ForgotPassword;
